import { resolveProjectKey } from './project.js'
import { metaFor, syncMeta, statusOf, isPinned, feedback as applyFeedback, archive as markArchived, recordUse, saveMeta } from './meta.js'
import { loadMeta } from './meta.js'
import { review, retrievability } from './shared/fsrs.js'
import { stableId, countChars } from './shared/text.js'
import { parseMemory } from './shared/markdown.js'
import { scoreCandidate } from './engines/write-gate.js'
import { rank } from './engines/retrieve.js'
import { jaccard, tokenSet } from './engines/bm25.js'
import { searchReferences } from './engines/reference.js'
import { planConsolidation } from './engines/consolidate.js'
import { migrateFromMemoryPalace } from './migrate.js'
import { previewProjections } from './preview.js'
import { existsSync, readFileSync } from 'node:fs'

const PLUGIN_VERSION = (() => {
  try { return JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version || '0.0.0' } catch { return '0.0.0' }
})()
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { existingTarget, revealPath } from './open.js'

function normalize(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

function referenceName(value) {
  const name = String(value || 'reference').trim().replace(/[\\/:*?"<>|]/g, '-').replace(/\.md$/i, '')
  return name === '' || name === '.' || name === '..' ? 'reference' : name
}

function closestMatch(entries, content) {
  const tokens = tokenSet(content)
  let best = null
  for (const entry of entries) {
    const similarity = jaccard(tokens, tokenSet(entry.text))
    if (best === null || similarity > best.similarity) best = { entry, similarity }
  }
  return best
}

function mergeText(oldText, newText) {
  const oldTokens = tokenSet(oldText)
  const newTokens = tokenSet(newText)
  if (String(newText).length <= String(oldText).length) return String(oldText)
  let adds = 0
  let loses = 0
  for (const token of newTokens) if (!oldTokens.has(token)) adds++
  for (const token of oldTokens) if (!newTokens.has(token)) loses++
  return adds > loses ? String(newText) : String(oldText)
}

function defaultSection(scope) {
  if (scope === 'global') return '全局记忆'
  if (scope === 'reference') return '参考'
  if (scope === 'working') return '会话'
  return '项目约定'
}

function parseArchive(text) {
  return parseMemory(text, { scope: 'archive' }).entries
}

function trustOf(item) {
  const alpha = Math.max(0, Number(item?.trustAlpha) || 2)
  const beta = Math.max(0, Number(item?.trustBeta) || 1)
  return alpha / (alpha + beta)
}

export function createService({ store, config }) {
  const meta = loadMeta(store)
  const planBySession = new Map()
  let lastModelRef = null
  let lastSessionId = null

  function projectKey(cwd) {
    const info = resolveProjectKey(cwd, config)
    if (cwd && config.projectStorage !== 'central' && info.root) {
      return store.registerProject({ key: info.key, root: info.root, displayName: info.root ? undefined : info.key }) || info.key
    }
    return info.key
  }

  function setPlanMode(sessionId, active) {
    if (!sessionId) return
    planBySession.set(sessionId, active === true)
  }

  function isPlanMode(sessionId) {
    return sessionId ? planBySession.get(sessionId) === true : false
  }

  function setLastModel(provider, model) {
    if (typeof provider === 'string' && provider !== '' && typeof model === 'string' && model !== '') {
      lastModelRef = { provider, model }
    }
  }

  function lastModel() {
    return lastModelRef
  }

  function setLastSession(sessionId) {
    if (typeof sessionId === 'string' && sessionId !== '') lastSessionId = sessionId
  }

  function lastSession() {
    return lastSessionId
  }

  function allEntries() {
    const entries = []
    const global = store.read('global', null)
    for (const entry of global.entries) entries.push({ ...entry, scope: 'global', key: 'global' })
    for (const key of store.listProjectKeys()) {
      const project = store.read('project', key)
      for (const entry of project.entries) entries.push({ ...entry, scope: 'project', key })
    }
    for (const name of store.listArchiveFiles()) {
      const archive = store.readArchive(name)
      const parsed = parseArchive(archive.text)
      for (const entry of parsed) entries.push({ ...entry, scope: 'archive', key: name })
    }
    syncMeta(meta, entries)
    return entries
  }

  function view(entry) {
    const item = metaFor(meta, entry)
    const status = statusOf(meta, entry, config)
    const retention = retrievability(item)
    return {
      id: entry.id,
      text: entry.text,
      section: entry.section,
      scope: entry.scope,
      key: entry.key,
      type: item.type ?? 'fact',
      source: item.source ?? 'user',
      status,
      importance: Number(item.importance) || 0.5,
      retention: Number(retention.toFixed(3)),
      trust: Number(trustOf(item).toFixed(3)),
      useCount: Number(item.useCount) || 0,
      lastUsed: item.lastUsed ?? null,
      created: item.created ?? null,
      pinned: isPinned(entry, item, config),
      excluded: item.excluded === true,
      stability: Number(item.S) || 3,
      rehearsals: Number(item.rehearsals) || 0,
      writeScore: Number.isFinite(Number(item.writeScore)) ? Number(item.writeScore) : null,
      mergeCount: Number(item.mergeCount) || 0,
    }
  }

  function locate(id) {
    for (const entry of allEntries()) {
      if (entry.id === id) return entry
    }
    return null
  }

  async function write(input = {}) {
    if (isPlanMode(input.sessionId)) return { ok: false, error: 'plan mode: memory writes are disabled' }
    const content = String(input.content ?? '').trim()
    if (content === '') return { ok: false, error: 'content is empty' }
    const scope = input.scope === 'global' || input.scope === 'reference' || input.scope === 'working' ? input.scope : 'project'
    const key = scope === 'project'
      ? (input.project || (input.cwd ? projectKey(input.cwd) : null))
      : scope === 'reference'
        ? referenceName(input.name || input.project)
        : null
    if (scope === 'project' && !key) {
      return { ok: false, error: 'project key is required for project scope' }
    }
    const section = String(input.section ?? '').trim() || defaultSection(scope)
    const current = store.read(scope, key)
    const explicit = input.explicit !== false
    const gate = scoreCandidate({
      content,
      scope,
      source: input.source ?? 'user',
      importance: input.importance,
      explicit,
    }, current.entries, config)
    const match = closestMatch(current.entries, content)
    const mergeLimit = Number(config.mergeSimilarity) || 0.8
    if (match !== null && match.similarity >= mergeLimit) {
      const existing = metaFor(meta, { ...match.entry, scope, key })
      const wasCandidate = existing.status === 'candidate'
      const session = String(input.sessionId || '')
      const mergedText = mergeText(match.entry.text, content)
      let changed = false
      if (mergedText !== match.entry.text) {
        const updated = await store.updateEntry(scope, key, match.entry.id, { text: mergedText, section: match.entry.section })
        if (updated !== null) {
          changed = true
          existing.updated = new Date().toISOString()
        }
      }
      existing.importance = Math.max(
        Number(existing.importance) || 0.5,
        Number.isFinite(Number(input.importance)) ? Math.min(1, Math.max(0, Number(input.importance))) : 0.5,
      )
      existing.mergeCount = (Number(existing.mergeCount) || 0) + 1
      existing.writeScore = Number(gate.probability.toFixed(3))
      if (wasCandidate) {
        const sessions = Array.isArray(existing.sessions) ? existing.sessions : []
        const independent = session !== '' && !sessions.includes(session)
        if (independent) {
          Object.assign(existing, review(existing, 3))
          existing.sessions = [...sessions, session].slice(-12)
          existing.rehearsals = (Number(existing.rehearsals) || 0) + 1
        }
        const stability = Number(config.consolidateStability) || 9
        if (explicit || Number(existing.S) >= stability) {
          existing.status = 'active'
          existing.promotedAt = new Date().toISOString()
        }
      }
      if (scope === 'global') existing.pinned = input.pinned !== false
      saveMeta(store, meta)
      return {
        ok: true,
        created: false,
        merged: true,
        promoted: wasCandidate && existing.status === 'active',
        changed,
        entry: view({ ...match.entry, text: changed ? mergedText : match.entry.text, scope, key }),
        gate: { probability: Number(gate.probability.toFixed(3)), decision: gate.decision },
      }
    }
    const id = stableId(scope === 'project' ? 'project:' + key : scope, section, content)
    if (!explicit && gate.decision === 'drop') {
      return { ok: false, error: 'rejected by write gate', gate: { probability: Number(gate.probability.toFixed(3)), decision: gate.decision } }
    }
    await store.appendEntry(scope, key, { id, text: content, section })
    const item = metaFor(meta, { id, text: content, section, scope })
    item.type = input.type ?? 'fact'
    item.source = input.source ?? 'user'
    item.importance = Number.isFinite(Number(input.importance)) ? Math.min(1, Math.max(0, Number(input.importance))) : 0.5
    item.status = input.forceCandidate ? 'candidate' : gate.decision === 'candidate' ? 'candidate' : 'active'
    if (item.status === 'candidate') {
      item.sessions = input.sessionId ? [String(input.sessionId)] : []
      item.rehearsals = 0
    }
    if (scope === 'global') item.pinned = input.pinned !== false
    item.writeScore = Number(gate.probability.toFixed(3))
    saveMeta(store, meta)
    return {
      ok: true,
      created: true,
      entry: view({ id, text: content, section, scope, key }),
      gate: { probability: Number(gate.probability.toFixed(3)), decision: gate.decision },
    }
  }

  function read(input = {}) {
    const scope = input.scope && input.scope !== 'all' ? input.scope : null
    const status = input.status && input.status !== 'all' ? input.status : null
    const section = input.section ? String(input.section) : null
    const limit = Math.max(1, Math.min(500, Number(input.limit) || 200))
    let entries = allEntries()
    if (scope) entries = entries.filter((entry) => entry.scope === scope)
    if (input.project && scope !== 'global') entries = entries.filter((entry) => entry.key === input.project)
    if (section) entries = entries.filter((entry) => entry.section === section)
    if (status) entries = entries.filter((entry) => statusOf(meta, entry, config) === status)
    return entries.slice(0, limit).map(view)
  }

  function referenceView(hit) {
    return {
      id: hit.id,
      text: hit.text,
      section: hit.section,
      scope: 'reference',
      key: hit.key,
      type: 'reference',
      source: 'reference',
      status: 'active',
      importance: 0.5,
      retention: 1,
      trust: 1,
      useCount: 0,
      lastUsed: null,
      created: null,
      pinned: false,
      excluded: false,
      stability: 3,
      rehearsals: 0,
      writeScore: null,
      mergeCount: 0,
      score: Number(hit.score) || 0,
    }
  }

  function search(input = {}) {
    const query = String(input.query ?? '').trim()
    if (query === '') return []
    const limit = Math.max(1, Math.min(50, Number(input.limit) || config.retrieveTopK))
    const project = input.project ? String(input.project) : (input.cwd ? projectKey(input.cwd) : null)
    const wantsReferences = input.scope !== 'global' && input.scope !== 'project'
    const references = wantsReferences ? searchReferences(store, query, Math.min(3, limit)) : []
    if (input.scope === 'reference') return references.map(referenceView)
    let entries = allEntries().filter((entry) => entry.scope !== 'reference')
    if (input.scope === 'global') {
      entries = entries.filter((entry) => entry.scope === 'global')
    } else if (input.scope === 'project') {
      entries = entries.filter((entry) => entry.scope === 'project' && (project === null || entry.key === project))
    } else if (input.scope !== 'all' && project) {
      entries = entries.filter((entry) => entry.scope === 'global' || (entry.scope === 'project' && entry.key === project))
    }
    const ranked = rank(query, entries, meta, { ...config, retrieveTopK: limit })
    const ids = ranked.map((item) => item.entry.id)
    recordUse(meta, ids)
    saveMeta(store, meta)
    const trace = store.readTrace()
    trace.push({
      time: new Date().toISOString(),
      kind: 'search',
      query,
      project,
      ids,
      scores: ranked.map((item) => ({ id: item.entry.id, score: Number(item.score.toFixed(4)) })),
    })
    store.writeTrace(trace)
    return [
      ...ranked.map((item) => ({ ...view(item.entry), score: Number(item.score.toFixed(4)), parts: item.parts })),
      ...references.map(referenceView),
    ]
  }

  function feedback(input = {}) {
    const id = String(input.id ?? '')
    const signal = String(input.signal ?? '')
    if (!id || !['useful', 'not_useful', 'wrong'].includes(signal)) {
      return { ok: false, error: 'id and signal (useful|not_useful|wrong) are required' }
    }
    const entry = locate(id)
    if (!entry) return { ok: false, error: 'memory not found: ' + id }
    const item = applyFeedback(meta, id, signal)
    if (item === null) return { ok: false, error: 'memory not found: ' + id }
    saveMeta(store, meta)
    store.appendFeedback({ time: new Date().toISOString(), id, signal })
    return { ok: true, entry: view(entry) }
  }

  function approve(input = {}) {
    const id = String(input.id ?? '')
    const entry = locate(id)
    if (!entry) return { ok: false, error: 'memory not found: ' + id }
    const item = metaFor(meta, entry)
    item.status = 'active'
    item.updated = new Date().toISOString()
    saveMeta(store, meta)
    return { ok: true, entry: view(entry) }
  }

  async function archive(input = {}) {
    if (isPlanMode(input.sessionId)) return { ok: false, error: 'plan mode: memory writes are disabled' }
    const id = String(input.id ?? '')
    const entry = locate(id)
    if (!entry) return { ok: false, error: 'memory not found: ' + id }
    if (entry.scope === 'archive') return { ok: false, error: 'memory is already archived' }
    const archived = await store.archiveEntry(entry.scope, entry.scope === 'global' ? null : entry.key, id)
    if (!archived) return { ok: false, error: 'memory changed; reload and retry' }
    markArchived(meta, id)
    saveMeta(store, meta)
    return { ok: true, id }
  }

  async function update(input = {}) {
    if (isPlanMode(input.sessionId)) return { ok: false, error: 'plan mode: memory writes are disabled' }
    const id = String(input.id ?? '')
    const entry = locate(id)
    if (!entry) return { ok: false, error: 'memory not found: ' + id }
    if (entry.scope === 'archive') return { ok: false, error: 'archived memory is read-only; restore it first' }
    const text = String(input.text ?? entry.text).trim()
    if (text === '') return { ok: false, error: 'text is empty' }
    const section = String(input.section ?? entry.section).trim() || entry.section
    const updated = await store.updateEntry(entry.scope, entry.scope === 'global' ? null : entry.key, id, { text, section })
    if (!updated) return { ok: false, error: 'memory changed; reload and retry' }
    const item = metaFor(meta, { ...entry, text, section })
    item.updated = new Date().toISOString()
    item.source = 'user'
    item.trustAlpha = Math.max(Number(item.trustAlpha) || 2, 3)
    item.status = item.status === 'disputed' ? 'active' : item.status
    saveMeta(store, meta)
    return { ok: true, entry: view({ ...entry, text, section }) }
  }

  async function reclassify(input = {}) {
    if (isPlanMode(input.sessionId)) return { ok: false, error: 'plan mode: memory writes are disabled' }
    const id = String(input.id ?? '')
    const target = input.scope === 'global' ? 'global' : input.scope === 'project' ? 'project' : ''
    if (!target) return { ok: false, error: 'target scope must be global or project' }
    const entry = locate(id)
    if (!entry) return { ok: false, error: 'memory not found: ' + id }
    if (entry.scope !== 'global' && entry.scope !== 'project') {
      return { ok: false, error: 'only global/project entries can be reclassified' }
    }
    if (entry.scope === target) return { ok: true, entry: view(entry), message: 'Already in target scope.' }
    const traceProject = [...store.readTrace()].reverse().find((row) => row.project)?.project
    const sourceKey = entry.scope === 'project' ? entry.key : null
    const targetKey = target === 'project' ? String(input.project || sourceKey || traceProject || store.listProjectKeys()[0] || '') : null
    if (target === 'project' && targetKey === '') return { ok: false, error: 'project key is required' }
    const destination = store.read(target, targetKey)
    if (destination.entries.some((item) => item.id === id)) {
      return { ok: false, error: 'target scope already contains this id' }
    }
    const taken = await store.takeEntry(entry.scope, entry.scope === 'global' ? null : entry.key, id)
    if (!taken) return { ok: false, error: 'memory changed; reload and retry' }
    await store.appendEntry(target, targetKey, { id: taken.id, text: taken.text, section: taken.section })
    const item = metaFor(meta, { ...entry, scope: target, key: targetKey })
    item.scope = target
    item.section = taken.section
    item.pinned = target === 'global'
    item.updated = new Date().toISOString()
    saveMeta(store, meta)
    return { ok: true, entry: view({ ...entry, scope: target, key: targetKey, text: taken.text, section: taken.section, pinned: item.pinned }) }
  }

  function pathEntries(project) {
    const traceProject = [...store.readTrace()].reverse().find((row) => row.project)?.project
    const key = String(project || traceProject || store.listProjectKeys()[0] || '')
    const projectFile = key ? store.fileFor('project', key) : null
    const entries = {
      data: { path: store.dirs.root, type: 'dir' },
      global: { path: store.fileFor('global', null), type: 'file' },
      project: projectFile ? { path: projectFile, type: 'file', project: key } : null,
      persona: { path: join(store.dirs.root, 'persona.md'), type: 'file' },
      conventions: { path: join(store.dirs.root, 'conventions.md'), type: 'file' },
      hostPersona: { path: join(homedir(), '.agents', 'AGENTS.md'), type: 'file' },
      references: { path: store.dirs.reference, type: 'dir' },
      chats: { path: store.dirs.chats, type: 'dir' },
      archive: { path: store.dirs.archive, type: 'dir' },
    }
    return Object.fromEntries(Object.entries(entries).filter(([, value]) => value))
  }

  async function openReference(name) {
    const safe = referenceName(name)
    const file = store.fileFor('reference', safe)
    if (!existsSync(file)) return { ok: false, error: 'path does not exist: ' + file }
    const opened = await revealPath(file, { reveal: true })
    return { ...opened, requested: file }
  }

  async function openPath(kind, project) {
    const paths = pathEntries(project)
    const entry = paths[String(kind || '')]
    if (!entry) return { ok: false, error: 'unknown file entry: ' + kind }
    const target = existingTarget(entry.path)
    if (!target) return { ok: false, error: 'path does not exist: ' + entry.path }
    const opened = await revealPath(target, { reveal: entry.type === 'file' && existsSync(entry.path) })
    if (!opened.ok) return { ...opened, kind, requested: entry.path }
    return { ...opened, kind, requested: entry.path, missing: target !== entry.path }
  }

  function status() {
    const entries = allEntries()
    const counts = { total: entries.length, active: 0, candidate: 0, fading: 0, archived: 0, disputed: 0, excluded: 0 }
    const scopes = { global: 0, project: 0, reference: 0, working: 0 }
    for (const entry of entries) {
      const state = statusOf(meta, entry, config)
      if (counts[state] !== undefined) counts[state]++
      if (scopes[entry.scope] !== undefined) scopes[entry.scope]++
    }
    const totalChars = entries.reduce((sum, entry) => sum + countChars(entry.text), 0)
    const trace = store.readTrace()
    const lastProject = [...trace].reverse().find((row) => row.project)?.project ?? (store.listProjectKeys()[0] ?? null)
    const projection = previewProjections({ store, config, projectKey: lastProject, service: { read } })
    const chars = projection.totalChars
    const globalChars = projection.sections.find((section) => section.title === '全局记忆')?.clippedChars || 0
    const projectChars = projection.sections.find((section) => section.title === '项目记忆')?.clippedChars || 0
    return {
      ok: true,
      version: PLUGIN_VERSION,
      dataDir: store.dirs.root,
      lastProject,
      counts,
      scopes,
      chars,
      globalChars,
      projectChars,
      totalChars,
      budget: config.maxInjectionChars,
      projects: store.listProjectKeys(),
      references: store.listReferenceNames(),
      referenceDocs: store.referenceDocs(),
      config: {
        writeThreshold: config.writeThreshold,
        candidateThreshold: config.candidateThreshold,
        mergeSimilarity: config.mergeSimilarity,
        consolidateStability: config.consolidateStability,
        maxInjectionChars: config.maxInjectionChars,
        retrieveTopK: config.retrieveTopK,
        staleDays: config.staleDays,
        archiveRetrievability: config.archiveRetrievability,
        globalNoForget: config.globalNoForget !== false,
        projectStorage: config.projectStorage,
        autoOrganize: config.autoOrganize !== false,
        autoOrganizeModel: config.autoOrganizeModel || '',
        autoOrganizeDelayMs: config.autoOrganizeDelayMs,
        assistantModel: config.assistantModel || '',
        assistantMaxInputChars: config.assistantMaxInputChars,
        chatHistoryChars: config.chatHistoryChars,
        chatMaxRounds: config.chatMaxRounds,
      },
      paths: pathEntries(),
    }
  }

  function consolidate() {
    return { ok: true, ...planConsolidation(allEntries().filter((entry) => entry.scope !== 'archive')) }
  }

  async function importLegacy(input = {}) {
    const cwd = input.cwd || process.cwd()
    const report = await migrateFromMemoryPalace({ store, cwd, dryRun: input.dryRun !== false })
    return { ok: true, ...report }
  }

  function reference(name) {
    const safe = referenceName(name)
    const content = store.readReference(safe)
    return content === '' ? { ok: false, error: 'reference not found: ' + safe } : { ok: true, name: safe, content }
  }

  function recordInjected(ids, sessionId, project, chars) {
    const unique = [...new Set(ids)]
    const trace = store.readTrace()
    trace.push({ time: new Date().toISOString(), kind: 'inject', sessionId: sessionId ?? null, project: project ?? null, ids: unique, chars: Number.isFinite(Number(chars)) ? Number(chars) : null })
    store.writeTrace(trace)
  }

  function trace() {
    return store.readTrace()
  }

  return {
    projectKey,
    setPlanMode,
    isPlanMode,
    setLastModel,
    lastModel,
    setLastSession,
    lastSession,
    allEntries,
    view,
    locate,
    write,
    read,
    search,
    feedback,
    approve,
    archive,
    update,
    reclassify,
    status,
    paths: pathEntries,
    openReference,
    openPath,
    consolidate,
    importLegacy,
    reference,
    recordInjected,
    trace,
    meta,
    store,
    config,
  }
}