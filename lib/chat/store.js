import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

const INDEX_VERSION = 1
const THREAD_VERSION = 1
const ID_PATTERN = /^c_[a-f0-9]{16}$/
const MAX_TITLE = 80
const MAX_THREADS = 100

function now() {
  return new Date().toISOString()
}

function cleanTitle(value, fallback = '新对话') {
  const title = String(value ?? '').replace(/\s+/g, ' ').trim()
  return (title || fallback).slice(0, MAX_TITLE)
}

function threadId() {
  return 'c_' + randomUUID().replace(/-/g, '').slice(0, 16)
}

function messageId() {
  return 'msg_' + randomUUID().replace(/-/g, '').slice(0, 16)
}

function summary(thread) {
  return {
    id: thread.id,
    title: thread.title,
    project: thread.project ?? null,
    createdAt: thread.createdAt,
    updatedAt: thread.updatedAt,
    count: Array.isArray(thread.messages) ? thread.messages.length : 0,
  }
}

function emptyThread(project) {
  const at = now()
  return {
    version: THREAD_VERSION,
    id: threadId(),
    title: '新对话',
    project: project || null,
    createdAt: at,
    updatedAt: at,
    messages: [],
  }
}

export function createChatStore(dataDir) {
  const dir = join(dataDir, 'chats')
  const indexFile = join(dir, 'index.json')
  const locks = new Map()

  function ensure() {
    mkdirSync(dir, { recursive: true })
    if (!existsSync(indexFile)) rebuildIndex()
  }

  function threadFile(id) {
    if (!ID_PATTERN.test(String(id ?? ''))) return null
    return join(dir, id + '.json')
  }

  function writeAtomic(file, value) {
    const tmp = file + '.tmp-' + process.pid + '-' + Date.now()
    writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8')
    renameSync(tmp, file)
  }

  function readJson(file) {
    try {
      return JSON.parse(readFileSync(file, 'utf8'))
    } catch {
      return null
    }
  }

  function readThread(id) {
    const file = threadFile(id)
    if (!file || !existsSync(file)) return null
    const thread = readJson(file)
    if (!thread || thread.id !== id || !Array.isArray(thread.messages)) return null
    return thread
  }

  function writeThread(thread) {
    writeAtomic(join(dir, thread.id + '.json'), thread)
  }

  function withLock(id, fn) {
    const previous = locks.get(id) ?? Promise.resolve()
    const next = previous.catch(() => {}).then(fn)
    locks.set(id, next)
    return next.finally(() => {
      if (locks.get(id) === next) locks.delete(id)
    })
  }

  function rebuildIndex() {
    mkdirSync(dir, { recursive: true })
    const threads = []
    for (const name of readdirSync(dir)) {
      if (!/^c_[a-f0-9]{16}\.json$/.test(name)) continue
      const thread = readJson(join(dir, name))
      if (thread && ID_PATTERN.test(thread.id) && Array.isArray(thread.messages)) threads.push(summary(thread))
    }
    threads.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    writeAtomic(indexFile, { version: INDEX_VERSION, threads: threads.slice(0, MAX_THREADS) })
    return threads
  }

  function readIndex() {
    const index = readJson(indexFile)
    if (!index || !Array.isArray(index.threads)) return rebuildIndex()
    return index.threads
  }

  function writeIndex() {
    const threads = []
    for (const name of readdirSync(dir)) {
      if (!/^c_[a-f0-9]{16}\.json$/.test(name)) continue
      const thread = readJson(join(dir, name))
      if (thread && ID_PATTERN.test(thread.id) && Array.isArray(thread.messages)) threads.push(summary(thread))
    }
    threads.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    writeAtomic(indexFile, { version: INDEX_VERSION, threads: threads.slice(0, MAX_THREADS) })
    return threads.slice(0, MAX_THREADS)
  }

  function list() {
    ensure()
    const threads = readIndex()
    const valid = threads.filter((thread) => thread && ID_PATTERN.test(String(thread.id ?? '')))
    valid.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))
    return valid
  }

  function get(id) {
    ensure()
    return readThread(id)
  }

  async function create(input = {}) {
    ensure()
    const threads = list()
    if (threads.length >= MAX_THREADS) {
      return { ok: false, error: 'thread limit reached (' + MAX_THREADS + ')' }
    }
    const thread = emptyThread(input.project)
    thread.title = cleanTitle(input.title)
    await withLock(thread.id, async () => {
      writeThread(thread)
      writeIndex()
    })
    return { ok: true, thread }
  }

  async function rename(id, title) {
    ensure()
    return withLock(id, async () => {
      const thread = readThread(id)
      if (!thread) return { ok: false, error: 'thread not found' }
      thread.title = cleanTitle(title, thread.title)
      thread.updatedAt = now()
      writeThread(thread)
      writeIndex()
      return { ok: true, thread: summary(thread) }
    })
  }

  async function setProject(id, project) {
    ensure()
    return withLock(id, async () => {
      const thread = readThread(id)
      if (!thread) return { ok: false, error: 'thread not found' }
      thread.project = String(project ?? '').trim() || null
      thread.updatedAt = now()
      writeThread(thread)
      writeIndex()
      return { ok: true, thread: summary(thread) }
    })
  }

  async function remove(id) {
    ensure()
    return withLock(id, async () => {
      const file = threadFile(id)
      if (!file || !existsSync(file)) return { ok: false, error: 'thread not found' }
      rmSync(file, { force: true })
      writeIndex()
      return { ok: true }
    })
  }

  async function append(id, message) {
    ensure()
    return withLock(id, async () => {
      const thread = readThread(id)
      if (!thread) return { ok: false, error: 'thread not found' }
      const at = message.at || now()
      const record = {
        ...message,
        id: message.id || messageId(),
        at,
      }
      thread.messages.push(record)
      if (thread.messages.length === 1 && record.role === 'user' && thread.title === '新对话') {
        thread.title = cleanTitle(record.text, thread.title)
      }
      thread.updatedAt = at
      writeThread(thread)
      writeIndex()
      return { ok: true, thread, message: record }
    })
  }

  async function fork(id) {
    ensure()
    return withLock(id, async () => {
      const source = readThread(id)
      if (!source) return { ok: false, error: 'thread not found' }
      const copy = emptyThread(source.project)
      copy.title = cleanTitle(source.title + ' (分支)')
      copy.messages = source.messages.map((message) => ({
        ...message,
        id: messageId(),
      }))
      copy.createdAt = now()
      copy.updatedAt = now()
      writeThread(copy)
      writeIndex()
      return { ok: true, thread: copy }
    })
  }

  ensure()
  return { dir, ensure, list, get, create, rename, setProject, remove, append, fork, rebuildIndex }
}
