import { resolveProjectKey } from './project.js'
import { metaFor, syncMeta, statusOf, isPinned, feedback as applyFeedback, archive as markArchived, recordUse, saveMeta } from './meta.js'
import { loadMeta } from './meta.js'
import { retrievability } from './shared/fsrs.js'
import { stableId, countChars } from './shared/text.js'
import { parseMemory } from './shared/markdown.js'
import { scoreCandidate } from './engines/write-gate.js'
import { rank } from './engines/retrieve.js'
import { planConsolidation } from './engines/consolidate.js'
import { migrateFromMemoryPalace } from './migrate.js'
import { existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import { existingTarget, revealPath } from './open.js'

function normalize(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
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
    for (const name of store.listReferenceNames()) {
      const reference = store.read('reference', name)
      for (const entry of reference.entries) entries.push({ ...entry, scope: 'reference', key: name })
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
    const key = scope === 'project' ? (input.project || (input.cwd ? projectKey(input.cwd) : null)) : null
    if (scope === 'project' && !key) {
      return { ok: false, error: 'project key is required for project scope' }
    }
    const section = String(input.section ?? '').trim() || defaultSection(scope)
    const current = store.read(scope, key)
    const duplicate = current.entries.find((entry) => normalize(entry.text) === normalize(content))
    if (duplicate) {
      return { ok: true, created: false, entry: view({ ...duplicate, scope, key }), message: 'Already present.' }
    }
    const id = stableId(scope === 'project' ? 'project:' + key : scope, section, content)
    const gate = scoreCandidate({
      content,
      scope,
      source: input.source ?? 'user',
      importance: input.importance,
      explicit: input.explicit !== false,
    }, current.entries, config)
    if (input.explicit === false && gate.decision === 'drop') {
      return { ok: false, error: 'rejected by write gate', gate: { probability: Number(gate.probability.toFixed(3)), decision: gate.decision } }
    }
    await store.appendEntry(scope, key, { id, text: content, section })
    const item = metaFor(meta, { id, text: content, section, scope })
    item.type = input.type ?? 'fact'
    item.source = input.source ?? 'user'
    item.importance = Number.isFinite(Number(input.importance)) ? Math.min(1, Math.max(0, Number(input.importance))) : 0.5
    item.status = gate.decision === 'candidate' ? 'candidate' : 'active'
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

  function search(input = {}) {
    const query = String(input.query ?? '').trim()
    if (query === '') return []
    const limit = Math.max(1, Math.min(50, Number(input.limit) || config.retrieveTopK))
    const entries = allEntries()
    const ranked = rank(query, entries, meta, { ...config, retrieveTopK: limit })
    const ids = ranked.map((item) => item.entry.id)
    recordUse(meta, ids)
    saveMeta(store, meta)
    const trace = store.readTrace()
    trace.push({
      time: new Date().toISOString(),
      kind: 'search',
      query,
      project: null,
      ids,
      scores: ranked.map((item) => ({ id: item.entry.id, score: Number(item.score.toFixed(4)) })),
    })
    store.writeTrace(trace)
    return ranked.map((item) => ({ ...view(item.entry), score: Number(item.score.toFixed(4)), parts: item.parts }))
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
    const activeEntries = entries.filter((entry) => statusOf(meta, entry, config) === 'active')
    const globalChars = activeEntries.filter((entry) => entry.scope === 'global').reduce((sum, entry) => sum + countChars(entry.text), 0)
    const projectChars = lastProject ? activeEntries.filter((entry) => entry.scope === 'project' && entry.key === lastProject).reduce((sum, entry) => sum + countChars(entry.text), 0) : 0
    const chars = Math.min(globalChars, config.maxInjectionChars) + Math.min(projectChars, config.maxInjectionChars)
    return {
      ok: true,
      dataDir: store.dirs.root,
      lastProject,
      counts,
      scopes,
      chars,
      totalChars,
      budget: config.maxInjectionChars,
      projects: store.listProjectKeys(),
      references: store.listReferenceNames(),
      config: {
        writeThreshold: config.writeThreshold,
        candidateThreshold: config.candidateThreshold,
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
    const content = store.readReference(name)
    return content === '' ? { ok: false, error: 'reference not found: ' + name } : { ok: true, name, content }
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