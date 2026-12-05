import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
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

  function ensure() {
    for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true })
  }

  function fileFor(scope, key, name) {
    if (scope === 'global') return join(dirs.global, 'MEMORY.md')
    if (scope === 'project') return join(dirs.projects, key || 'default', 'MEMORY.md')
    if (scope === 'reference') return join(dirs.reference, (name || 'reference') + '.md')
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
    try {
      return readdirSync(dirs.projects, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort()
    } catch {
      return []
    }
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
    return readText(fileFor('reference', null, name))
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
    listReferenceNames,
    readReference,
    listArchiveFiles,
    readArchive,
    readMeta,
    writeMeta,
    appendFeedback,
    readTrace,
    writeTrace,
  }
}