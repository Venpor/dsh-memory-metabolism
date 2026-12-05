import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { createChatStore } from '../lib/chat/store.js'
import { runChatTurn } from '../lib/chat/agent.js'

class FakeAssembler {
  constructor() { this.chunks = [] }
  push(chunk) { this.chunks.push(chunk) }
  get finish() { return (this.chunks.find((chunk) => chunk.type === 'finish')?.reason) || { kind: 'stop' } }
  blocks() { return this.chunks.map((chunk) => chunk.type === 'text-delta' ? { type: 'text', text: chunk.text } : chunk).filter((chunk) => chunk.type === 'text' || chunk.type === 'tool-call') }
  message() { return { role: 'assistant', content: [] } }
}

let call = 0
const host = {
  BlockAssembler: FakeAssembler,
  createUserMessage: (value) => ({ role: 'user', ...value }),
  createAssistantMessage: (value) => ({ role: 'assistant', ...value }),
  createToolResultMessage: (value) => ({ role: 'tool', ...value }),
}

const ctx = {
  llm: {
    stream(options) {
      call++
      assert.equal(Array.isArray(options.tools), true)
      assert.equal(options.tools.length, 5)
      return (async function* () {
        if (call === 1) {
          yield { type: 'text-delta', text: '准备写入。' }
          yield { type: 'tool-call', id: 'call_1', name: 'memory_apply', arguments: JSON.stringify({ ops: [{ op: 'add', scope: 'global', section: '测试', content: '真实工具调用测试。' }] }) }
          yield { type: 'finish', reason: { kind: 'tool-calls' } }
        } else {
          yield { type: 'text-delta', text: '已写入。' }
          yield { type: 'finish', reason: { kind: 'stop' } }
        }
      })()
    },
  },
}

const temp = mkdtempSync(join(tmpdir(), 'memory-chat-agent-'))
const store = createStore(temp)
store.ensure()
const config = normalizeConfig({ dataDir: temp, assistantModel: 'fake/chat', chatHistoryChars: 12000, chatMaxRounds: 4 })
const service = createService({ store, config })
const chatStore = createChatStore(temp)
const created = await chatStore.create({ project: 'atlas' })
const events = []
const result = await runChatTurn({
  ctx, service, config, chatStore, host,
  thread: created.thread,
  text: '请写入一条测试记忆。',
  onEvent: (event) => events.push(event.type),
})
assert.equal(result.ok, true)
assert.match(result.message.text, /已写入/)
assert.ok(events.includes('delta'))
assert.ok(events.includes('tool-end'))
assert.ok(events.includes('assistant-done'))
const detail = chatStore.get(created.thread.id)
assert.equal(detail.messages.length, 2)
assert.equal(detail.messages[1].tools.length, 1)
assert.equal(detail.messages[1].tools[0].name, 'memory_apply')
const entries = service.search({ query: '真实工具调用测试' })
assert.equal(entries.length, 1)
assert.equal(entries[0].text, '真实工具调用测试。')
console.log('chat agent tests passed')