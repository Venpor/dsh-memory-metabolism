import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createChatStore } from '../lib/chat/store.js'

const temp = mkdtempSync(join(tmpdir(), 'memory-chat-store-'))
const store = createChatStore(temp)
const created = await store.create({ project: 'atlas' })
assert.equal(created.ok, true)
const id = created.thread.id
assert.match(id, /^c_[a-f0-9]{16}$/)
const user = await store.append(id, { role: 'user', text: '把这条记下来：提交前先跑测试。' })
assert.equal(user.ok, true)
assert.equal(user.thread.title, '把这条记下来：提交前先跑测试。')
const assistant = await store.append(id, { role: 'assistant', text: '已处理。', tools: [{ name: 'memory_apply', ok: true, summary: '应用 1 项' }] })
assert.equal(assistant.ok, true)
const list = store.list()
assert.equal(list.length, 1)
assert.equal(list[0].count, 2)
const renamed = await store.rename(id, '新名字')
assert.equal(renamed.thread.title, '新名字')
const forked = await store.fork(id)
assert.equal(forked.ok, true)
assert.notEqual(forked.thread.id, id)
assert.equal(forked.thread.messages.length, 2)
assert.match(forked.thread.title, /分支/)
const detail = store.get(id)
assert.equal(detail.messages.length, 2)
const removed = await store.remove(id)
assert.equal(removed.ok, true)
assert.equal(store.get(id), null)
assert.equal(store.list().length, 1)
console.log('chat store tests passed')