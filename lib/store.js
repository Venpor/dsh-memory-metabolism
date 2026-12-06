import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { createHash } from 'node:crypto'
import { entryBlock, parseMemory, serializeMemory, removeEntry, upsertEntry } from './shared/markdown.js'
import { nowISO, todayISO } from './shared/text.js'

const LOCK_TIMEOUT_MS = 10_000
const locks = new Map()

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function withLock(file, fn) {
  const key = file.toLowerCase()
  const started = Date.now()
  while (locks.has(key)) {
    if (Date.now() - started > LOCK_TIMEOUT_MS) throw new Error('memory file is busy: ' + file)
    await sleep(25)
  }
  let release
  const gate = new Promise((resolve) => { release = resolve })
  locks.set(key, gate)
  try {
    return await fn()
  } finally {
    locks.delete(key)
    release()
  }
}

function readText(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

function atomicWrite(file, text) {
  mkdirSync(dirname(file), { recursive: true })
  const temp = file + '.tmp-' + process.pid + '-' + Date.now()
  writeFileSync(temp, text, 'utf8')
  try {
    renameSync(temp, file)
  } catch {
    writeFileSync(file, text, 'utf8')
    try { statSync(temp) } catch { /* no temp */ }
  }
}

export function createStore(dataDir) {
  const dirs = {
    root: dataDir,
    global: join(dataDir, 'global'),
    projects: join(dataDir, 'projects'),
    reference: join(dataDir, 'reference'),
    working: join(dataDir, 'working'),
    chats: join(dataDir, 'chats'),
    archive: join(dataDir, 'archive'),
    meta: join(dataDir, 'meta'),
    backups: join(dataDir, 'backups'),
  }

  const registryFile = join(dirs.meta, 'projects.json')
  const projectRoots = new Map()
  let registryLoaded = false

  function shortHash(value) {
    return createHash('sha1').update(String(value).toLowerCase()).digest('hex').slice(0, 8)
  }

  function loadProjects() {
    if (registryLoaded) return
    registryLoaded = true
    try {
      const doc = JSON.parse(readText(registryFile) || '{}')
      for (const [key, value] of Object.entries(doc.projects || {})) {
        if (value && typeof value.root === 'string' && value.root !== '') projectRoots.set(key, { ...value, key })
      }
    } catch {
      // A malformed registry must not prevent memory access; central fallback remains.
    }
  }

  function saveProjects() {
    mkdirSync(dirs.meta, { recursive: true })
    const projects = Object.fromEntries([...projectRoots.entries()].sort(([a], [b]) => a.localeCompare(b)))
    atomicWrite(registryFile, JSON.stringify({ version: 1, projects }, null, 2) + '\n')
  }

  function projectInfo(key) {
    loadProjects()
    return projectRoots.get(key) || null
  }

  function projectLocalFile(key, root) {
    return join(root, '.deepseek-harness', 'MEMORY.md')
  }

  function mergeLegacyProject(key, root) {
    const localFile = projectLocalFile(key, root)
    const legacyFile = join(dirs.projects, key, 'MEMORY.md')
    if (!existsSync(legacyFile)) return false
    const legacy = parseMemory(readText(legacyFile), { scope: 'project:' + key })
    const localText = readText(localFile)
    const local = parseMemory(localText, { scope: 'project:' + key })
    const seen = new Set(local.entries.map((entry) => entry.text.trim().toLowerCase()))
    let added = 0
    for (const entry of legacy.entries) {
      const signature = entry.text.trim().toLowerCase()
      if (signature === '' || seen.has(signature)) continue
      seen.add(signature)
      upsertEntry(local.sections, { id: entry.id, text: entry.text, section: entry.section })
      added++
    }
    if (added === 0 && localText !== '') return true
    if (localText !== '') backup(localFile)
    atomicWrite(localFile, serializeMemory(local.sections))
    return true
  }

  function registerProject(input = {}) {
    loadProjects()
    const rawRoot = String(input.root || '')
    if (rawRoot === '') return null
    const root = resolve(rawRoot)
    let key = String(input.key || basename(root)).trim() || basename(root)
    const existing = projectRoots.get(key)
    if (existing && resolve(existing.root).toLowerCase() !== root.toLowerCase()) {
      const base = key
      key = base + '-' + shortHash(root)
      let suffix = 1
      while (projectRoots.has(key) && resolve(projectRoots.get(key).root).toLowerCase() !== root.toLowerCase()) {
        key = base + '-' + shortHash(root) + '-' + suffix++
      }
    }
    const current = projectRoots.get(key)
    if (current) {
      const seen = Date.parse(current.lastSeen || '')
      if (Number.isFinite(seen) && Date.now() - seen < 300_000) return key
      current.lastSeen = nowISO()
      current.displayName = input.displayName || current.displayName || basename(root)
      current.remote = input.remote || current.remote || null
    } else {
      projectRoots.set(key, {
        key,
        id: 'p_' + shortHash(key + ':' + root),
        root,
        displayName: input.displayName || basename(root),
        remote: input.remote || null,
        createdAt: nowISO(),
        lastSeen: nowISO(),
      })
      mkdirSync(join(root, '.deepseek-harness'), { recursive: true })
      writeFileSync(join(root, '.deepseek-harness', 'project.json'), JSON.stringify(projectRoots.get(key), null, 2) + '\n', 'utf8')
      mergeLegacyProject(key, root)
    }
    saveProjects()
    return key
  }

  function ensure() {
    for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true })
  }

  function fileFor(scope, key, name) {
    if (scope === 'global') return join(dirs.global, 'MEMORY.md')
    if (scope === 'project') {
      const info = projectInfo(key || 'default')
      return info ? projectLocalFile(info.key, info.root) : join(dirs.projects, key || 'default', 'MEMORY.md')
    }
    if (scope === 'reference') return join(dirs.reference, (name || key || 'reference') + '.md')
    if (scope === 'working') return join(dirs.working, (key || 'session') + '.md')
    throw new Error('unknown scope: ' + scope)
  }

  function read(scope, key) {
    const file = fileFor(scope, key)
    const text = readText(file)
    const identity = scope === 'project'
      ? 'project:' + (key || 'default')
      : scope === 'reference'
        ? 'reference:' + (key || 'reference')
        : scope
    const parsed = parseMemory(text, { scope: identity })
    return { file, text, sections: parsed.sections, entries: parsed.entries }
  }

  function backup(file) {
    if (!existsSync(file)) return null
    mkdirSync(dirs.backups, { recursive: true })
    const stamp = nowISO().replace(/[:.]/g, '-')
    const target = join(dirs.backups, stamp + '-' + basename(file))
    copyFileSync(file, target)
    return target
  }

  function writeLocked(file, sections) {
    mkdirSync(dirname(file), { recursive: true })
    backup(file)
    atomicWrite(file, serializeMemory(sections))
    return file
  }

  async function write(scope, key, sections) {
    const file = fileFor(scope, key)
    return withLock(file, async () => writeLocked(file, sections))
  }

  async function mutate(scope, key, fn) {
    const file = fileFor(scope, key)
    return withLock(file, async () => {
      const current = read(scope, key)
      const outcome = fn(current)
      if (outcome === null || outcome === false) return null
      writeLocked(file, current.sections)
      return outcome
    })
  }

  async function appendEntry(scope, key, entry) {
    return mutate(scope, key, (current) => {
      upsertEntry(current.sections, entry)
      return current.file
    })
  }

  async function updateEntry(scope, key, id, patch) {
    return mutate(scope, key, (current) => {
      let found = null
      for (const section of current.sections) {
        const index = section.entries.findIndex((entry) => entry.id === id)
        if (index >= 0) {
          found = section.entries[index]
          section.entries.splice(index, 1)
          break
        }
      }
      if (found === null) return null
      const next = {
        id,
        text: patch.text ?? found.text,
        section: patch.section ?? found.section,
      }
      upsertEntry(current.sections, next)
      return next
    })
  }

  async function takeEntry(scope, key, id) {
    return mutate(scope, key, (current) => {
      const entry = current.entries.find((item) => item.id === id)
      if (!entry) return null
      removeEntry(current.sections, id)
      return entry
    })
  }

  async function archiveEntry(scope, key, id) {
    const found = await mutate(scope, key, (current) => {
      const entry = current.entries.find((item) => item.id === id)
      if (!entry) return null
      removeEntry(current.sections, id)
      return entry
    })
    if (found === null) return null
    const archiveFile = join(dirs.archive, todayISO() + '.md')
    const archived = readText(archiveFile)
    const block = entryBlock(found) + '\n'
    atomicWrite(archiveFile, archived + (archived.endsWith('\n') || archived === '' ? '' : '\n') + block)
    return found
  }

  function listProjectKeys() {
    loadProjects()
    const keys = new Set(projectRoots.keys())
    try {
      for (const entry of readdirSync(dirs.projects, { withFileTypes: true })) {
        if (entry.isDirectory()) keys.add(entry.name)
      }
    } catch { /* central legacy directory is optional */ }
    return [...keys].sort()
  }

  function listReferenceNames() {
    try {
      return readdirSync(dirs.reference)
        .filter((name) => name.toLowerCase().endsWith('.md'))
        .map((name) => name.slice(0, -3))
        .sort()
    } catch {
      return []
    }
  }

  function readReference(name) {
    return readText(fileFor('reference', name))
  }

  function referenceDocs() {
    return listReferenceNames().map((name) => {
      const file = fileFor('reference', name)
      let size = 0
      let updated = null
      try {
        const info = statSync(file)
        size = info.size
        updated = info.mtime.toISOString()
      } catch { /* a file can disappear between list and stat */ }
      return { name, file, size, updated }
    })
  }

  function listArchiveFiles() {
    try {
      return readdirSync(dirs.archive)
        .filter((name) => name.toLowerCase().endsWith('.md'))
        .sort()
    } catch {
      return []
    }
  }

  function readArchive(name) {
    const file = join(dirs.archive, name)
    return { file, text: readText(file) }
  }

  function dailyLogFile(projectKey) {
    const key = String(projectKey || 'default')
    const info = projectInfo(key)
    const root = info ? info.root : join(dirs.projects, key)
    return join(root, '.deepseek-harness', 'memory', todayISO() + '.md')
  }

  function appendDailyLog(projectKey, text) {
    const body = String(text || '').trim()
    if (body === '') return null
    const file = dailyLogFile(projectKey)
    const existing = readText(file)
    const header = '# ' + todayISO() + '\n\n'
    const next = (existing === '' ? header : existing.endsWith('\n') ? existing : existing + '\n') + body + '\n'
    atomicWrite(file, next)
    return file
  }

  function readOrganizer() {
    try { return JSON.parse(readText(join(dirs.meta, 'organizer.json')) || '{}') } catch { return {} }
  }

  function writeOrganizer(state) {
    mkdirSync(dirs.meta, { recursive: true })
    atomicWrite(join(dirs.meta, 'organizer.json'), JSON.stringify(state, null, 2) + '\n')
  }

  function readErrors() {
    try {
      return readText(join(dirs.meta, 'errors.jsonl'))
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line) => { try { return JSON.parse(line) } catch { return null } })
        .filter(Boolean)
        .slice(-50)
    } catch {
      return []
    }
  }

  function appendError(event) {
    mkdirSync(dirs.meta, { recursive: true })
    const errors = readErrors()
    errors.push({ time: nowISO(), ...event })
    const file = join(dirs.meta, 'errors.jsonl')
    atomicWrite(file, errors.slice(-50).map((item) => JSON.stringify(item)).join('\n') + '\n')
    return errors[errors.length - 1]
  }

  function readMeta() {
    const file = join(dirs.meta, 'index.json')
    try {
      return JSON.parse(readText(file) || '{}')
    } catch {
      return {}
    }
  }

  function writeMeta(meta) {
    mkdirSync(dirs.meta, { recursive: true })
    atomicWrite(join(dirs.meta, 'index.json'), JSON.stringify(meta, null, 2) + '\n')
  }

  function appendFeedback(event) {
    mkdirSync(dirs.meta, { recursive: true })
    const file = join(dirs.meta, 'feedback.jsonl')
    const line = JSON.stringify(event) + '\n'
    writeFileSync(file, readText(file) + line, 'utf8')
  }

  function readTrace() {
    try {
      return JSON.parse(readText(join(dirs.meta, 'trace.json')) || '[]')
    } catch {
      return []
    }
  }

  function writeTrace(trace) {
    mkdirSync(dirs.meta, { recursive: true })
    atomicWrite(join(dirs.meta, 'trace.json'), JSON.stringify(trace.slice(-50), null, 2) + '\n')
  }

  return {
    dirs,
    ensure,
    fileFor,
    read,
    write,
    appendEntry,
    updateEntry,
    archiveEntry,
    takeEntry,
    backup,
    listProjectKeys,
    projectInfo,
    registerProject,
    listReferenceNames,
    referenceDocs,
    readReference,
    listArchiveFiles,
    readArchive,
    readMeta,
    writeMeta,
    appendDailyLog,
    dailyLogFile,
    readOrganizer,
    writeOrganizer,
    readErrors,
    appendError,
    appendFeedback,
    readTrace,
    writeTrace,
  }
}