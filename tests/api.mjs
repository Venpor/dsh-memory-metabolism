import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { registerRoutes } from '../lib/api.js'
import { createChatStore } from '../lib/chat/store.js'

const temp = mkdtempSync(join(tmpdir(), 'memory-api-'))
const config = normalizeConfig({ dataDir: temp })
const store = createStore(temp)
store.ensure()
const service = createService({ store, config })
const chatStore = createChatStore(temp)
chatStore.ensure()

const routes = new Map()
const gateCtx = { get: (name) => name === 'connection' ? { requestRejection: () => undefined } : undefined }
const ctx = {
  webServer: {
    register({ path, handler }) { routes.set(path, handler); return () => {} },
  },
  inject(_names, cb) { cb(gateCtx); return { dispose() {} } },
  effect(fn) { const dispose = fn(); return dispose },
  get() { return undefined },
}
registerRoutes({ ctx, service, store, config, chatStore })

function makeRequest({ method, url, headers = {}, body }) {
  const req = new EventEmitter()
  req.method = method
  req.url = url
  req.headers = headers
  req.socket = { remoteAddress: '127.0.0.1' }
  process.nextTick(() => {
    if (body !== undefined) req.emit('data', Buffer.from(body))
    req.emit('end')
  })
  return req
}

function makeResponse() {
  return {
    status: 0,
    headers: null,
    body: '',
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body) { this.body = body },
  }
}

async function request(path, options) {
  const handler = routes.get('/api/memory-metabolism' + path)
  assert.equal(typeof handler, 'function', 'route exists: ' + path)
  const req = makeRequest(options)
  const res = makeResponse()
  await handler(req, res)
  return { status: res.status, body: res.body ? JSON.parse(res.body) : null }
}

const status = await request('/status', { method: 'GET', url: '/api/memory-metabolism/status', headers: { 'x-memory-metabolism': '1' } })
assert.equal(status.status, 200)
assert.equal(status.body.ok, true)

const denied = await request('/write', {
  method: 'POST',
  url: '/api/memory-metabolism/write',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ content: 'x' }),
})
assert.equal(denied.status, 403)

const thread = await request('/chat/threads', {
  method: 'POST',
  url: '/api/memory-metabolism/chat/threads',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ title: 'API 线程', project: 'atlas' }),
})
assert.equal(thread.status, 200)
assert.equal(thread.body.ok, true)
const threads = await request('/chat/threads', { method: 'GET', url: '/api/memory-metabolism/chat/threads', headers: { 'x-memory-metabolism': '1' } })
assert.equal(threads.status, 200)
assert.equal(threads.body.threads.length, 1)

const written = await request('/write', {
  method: 'POST',
  url: '/api/memory-metabolism/write',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ content: '接口写入测试：提交前先跑测试。', scope: 'global', section: '测试', importance: 0.8 }),
})
assert.equal(written.status, 200)
assert.equal(written.body.ok, true)
assert.match(written.body.entry.id, /^m_/)

const entries = await request('/entries', { method: 'GET', url: '/api/memory-metabolism/entries?scope=global', headers: { 'x-memory-metabolism': '1' } })
assert.equal(entries.status, 200)
assert.equal(entries.body.entries.length, 1)

const feedback = await request('/feedback', {
  method: 'POST',
  url: '/api/memory-metabolism/feedback',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ id: written.body.entry.id, signal: 'useful' }),
})
assert.equal(feedback.status, 200)
assert.equal(feedback.body.ok, true)

assert.equal(typeof status.body.paths.global.path, 'string')
assert.match(status.body.version, /^\d+\.\d+\.\d+$/)

const projectWrite = await request('/write', {
  method: 'POST',
  url: '/api/memory-metabolism/write',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ content: '接口重分类测试。', scope: 'project', project: 'atlas', section: '测试', importance: 0.6 }),
})
assert.equal(projectWrite.status, 200)
const moved = await request('/reclassify', {
  method: 'POST',
  url: '/api/memory-metabolism/reclassify',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ id: projectWrite.body.entry.id, scope: 'global' }),
})
assert.equal(moved.status, 200)
assert.equal(moved.body.entry.scope, 'global')

const badOpen = await request('/open', {
  method: 'POST',
  url: '/api/memory-metabolism/open',
  headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', host: 'localhost' },
  body: JSON.stringify({ kind: 'not-a-known-entry' }),
})
assert.equal(badOpen.status, 400)

const diagnostics = await request('/diagnostics', { method: 'GET', url: '/api/memory-metabolism/diagnostics', headers: { 'x-memory-metabolism': '1' } })
assert.equal(diagnostics.status, 200)
assert.equal(diagnostics.body.ok, true)
assert.equal(typeof diagnostics.body.preview.totalChars, 'number')
assert.equal(Array.isArray(diagnostics.body.lastInjections), true)
assert.equal(Array.isArray(diagnostics.body.errors), true)

console.log('api tests passed')