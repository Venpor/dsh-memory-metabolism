import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { createAutoOrganizer, parseProposals } from '../lib/organizer.js'
import { previewProjections } from '../lib/preview.js'

const temp = mkdtempSync(join(tmpdir(), 'memory-organizer-'))
const config = normalizeConfig({
  dataDir: temp,
  autoOrganize: true,
  autoOrganizeDelayMs: 10,
  autoOrganizeMinChars: 1,
  autoOrganizeMaxChars: 12000,
  autoOrganizeModel: 'fake/model',
})
const store = createStore(temp)
store.ensure()
const service = createService({ store, config })

const handlers = new Map()
let calls = 0
const ctx = {
  on(name, handler) { handlers.set(name, handler); return () => handlers.delete(name) },
  llm: {
    stream() {
      calls++
      return (async function* () {
        yield { type: 'text-delta', text: JSON.stringify([{ content: '项目发布前必须运行测试。', scope: 'project', section: '发布', type: 'convention', importance: 0.8 }]) }
        yield { type: 'finish', reason: { kind: 'stop' } }
      })()
    },
  },
}
const host = { createUserMessage: (message) => message }
const organizer = createAutoOrganizer({ ctx, service, store, config, host })
organizer.register()

const root = mkdtempSync(join(tmpdir(), 'memory-organizer-root-'))
writeFileSync(join(root, '.dsh-project'), 'organizer-test\n')
const session = { id: 'organizer-session', header: { cwd: root } }
organizer.handle(session, { type: 'user/message', data: { text: '记住：发布前必须运行测试。', source: { kind: 'user' } } })
organizer.handle(session, { type: 'assistant/message', data: { text: '明白，先跑测试。' } })
organizer.handle(session, { type: 'turn/end', data: { reason: { kind: 'stop' } } })
const state = await organizer.flush('organizer-session')
assert.equal(state.status, 'ok')
assert.equal(state.proposals >= 1, true)
assert.equal(calls, 1)
assert.equal(service.read({ scope: 'project' }).some((entry) => entry.text.includes('项目发布前必须运行测试')), true)
assert.equal(existsSync(join(root, '.deepseek-harness', 'memory')), true)

service.setPlanMode('plan-session', true)
const planSession = { id: 'plan-session', header: { cwd: root } }
organizer.handle(planSession, { type: 'user/message', data: { text: '计划模式下不要写记忆。', source: { kind: 'user' } } })
organizer.handle(planSession, { type: 'turn/end', data: { reason: { kind: 'stop' } } })
await organizer.flush('plan-session')
const planState = organizer.status()
assert.equal(planState.status, 'skipped')
assert.equal(planState.reason, 'plan mode')

assert.equal(parseProposals('```json\n[{"content":"这是一条足够长的记忆内容"} ]\n```').length, 1)
assert.equal(parseProposals('not json').length, 0)

await service.write({ content: '用户偏好简短回答。', scope: 'global', section: '偏好', importance: 0.7 })
const preview = previewProjections({ store, config, projectKey: 'organizer-test', service })
assert.equal(preview.project, 'organizer-test')
assert.equal(preview.sections.some((section) => section.title === '全局记忆'), true)
assert.equal(preview.totalChars > 0, true)

console.log('organizer tests passed')
