import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { CHAT_TOOLS, executeChatTool } from '../lib/chat/tools.js'

const temp = mkdtempSync(join(tmpdir(), 'memory-chat-tools-'))
const store = createStore(temp)
store.ensure()
const service = createService({ store, config: normalizeConfig({ dataDir: temp }) })
assert.equal(CHAT_TOOLS.length, 5)
const added = await executeChatTool({ name: 'memory_apply', service, project: 'atlas', args: { ops: [{ op: 'add', scope: 'project', section: '测试', content: '提交前先跑测试。' }] } })
assert.equal(added.ok, true)
assert.match(added.content.results[0].id, /^m_/)
const search = await executeChatTool({ name: 'memory_search', service, project: 'atlas', args: { query: '提交前' } })
assert.equal(search.ok, true)
assert.equal(search.content.entries.length, 1)
const status = await executeChatTool({ name: 'memory_status', service, project: 'atlas', args: {} })
assert.equal(status.ok, true)
assert.equal(status.content.counts.total, 1)
const unknown = await executeChatTool({ name: 'run_code', service, project: 'atlas', args: {} })
assert.equal(unknown.ok, false)
assert.equal(unknown.unknown, true)
console.log('chat tools tests passed')
