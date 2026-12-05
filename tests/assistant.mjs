import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { parseAssistantResponse, buildMemoryIndex, buildUserPrompt, applyOperations } from '../lib/assistant.js'

const parsed = parseAssistantResponse('\u0060\u0060\u0060json\n{"reply":"好的","operations":[{"op":"add","scope":"global","section":"测试","content":"一条测试记忆","importance":0.7}]}\n\u0060\u0060\u0060')
assert.equal(parsed.reply, '好的')
assert.equal(parsed.operations.length, 1)
assert.equal(parsed.operations[0].op, 'add')
assert.equal(parsed.operations[0].content, '一条测试记忆')

const invalid = parseAssistantResponse('not json')
assert.equal(invalid.operations.length, 0)
assert.equal(invalid.errors.length > 0, true)

const index = buildMemoryIndex([{ id: 'm_1', scope: 'project', key: 'atlas', section: '约定', text: '提交前先跑测试' }], ['atlas'], 'atlas')
assert.match(index, /project:atlas/)
assert.match(index, /m_1/)
const prompt = buildUserPrompt({ message: '整理这份文档', document: '# 会议记录\n- 先跑测试', index, currentProject: 'atlas' })
assert.match(prompt, /会议记录/)
assert.match(prompt, /当前|default project|atlas/)

const temp = mkdtempSync(join(tmpdir(), 'memory-assistant-'))
const store = createStore(temp)
store.ensure()
const config = normalizeConfig({ dataDir: temp })
const service = createService({ store, config })
const added = await applyOperations({
  service,
  defaultProject: 'atlas',
  operations: [
    { op: 'add', scope: 'global', section: '整理', content: '助手导入的一条记忆。', type: 'fact', importance: 0.7 },
  ],
})
assert.equal(added.ok, true)
assert.equal(added.results[0].ok, true)
const entryId = added.results[0].id
assert.match(entryId, /^m_/)
const archived = await applyOperations({ service, defaultProject: 'atlas', operations: [{ op: 'archive', id: entryId }] })
assert.equal(archived.results[0].ok, true)
assert.equal(service.read({ scope: 'global' }).length, 0)

console.log('assistant tests passed')
