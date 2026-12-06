import assert from 'node:assert/strict'
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createStore } from '../lib/store.js'
import { createService } from '../lib/service.js'
import { normalizeConfig } from '../lib/config.js'
import { parseMemory, serializeMemory } from '../lib/shared/markdown.js'
import { retrievability, initialMemory } from '../lib/shared/fsrs.js'
import { search } from '../lib/engines/bm25.js'
import { scoreCandidate } from '../lib/engines/write-gate.js'
import { resolveProjectKey } from '../lib/project.js'
import { migrateFromMemoryPalace } from '../lib/migrate.js'
import { previewProjections } from '../lib/preview.js'

const temp = mkdtempSync(join(tmpdir(), 'memory-metabolism-'))
const config = normalizeConfig({ dataDir: temp, writeThreshold: 0.65, candidateThreshold: 0.45 })
const store = createStore(temp)
store.ensure()
const service = createService({ store, config })

// Markdown round-trip keeps ids and multi-line text.
{
  const parsed = parseMemory('## 项目约定\n\n- 第一条\n  续行\n\n- 第二条\n', { scope: 'global' })
  assert.equal(parsed.entries.length, 2)
  assert.match(parsed.entries[0].text, /续行/)
  const text = serializeMemory(parsed.sections)
  const reparsed = parseMemory(text, { scope: 'global' })
  assert.equal(reparsed.entries.length, 2)
  assert.equal(reparsed.entries[0].id, parsed.entries[0].id)
}

// Write, read, search, feedback and approve.
const globalWrite = await service.write({ content: '提权说明走内联审批框，不另起消息。', scope: 'global', section: '协作约定', importance: 0.9 })
assert.equal(globalWrite.ok, true)
assert.equal(globalWrite.created, true)
const projectWrite = await service.write({ content: '部署前先跑 npm pack --dry-run。', scope: 'project', project: 'demo', section: '发布', importance: 0.8 })
assert.equal(projectWrite.ok, true)

// Plan mode blocks tool writes, not UI writes.
service.setPlanMode('plan-session', true)
const blocked = await service.write({ content: '计划模式不应写入。', scope: 'global', sessionId: 'plan-session' })
assert.equal(blocked.ok, false)
service.setPlanMode('plan-session', false)

assert.equal(globalWrite.entry.pinned, true)
const paths = service.paths()
assert.equal(typeof paths.global.path, 'string')
assert.equal(typeof paths.data.path, 'string')

const moveSource = await service.write({ content: '这条项目记忆要移动到用户级。', scope: 'project', project: 'move-demo', section: '迁移', importance: 0.7 })
assert.equal(moveSource.ok, true)
const moved = await service.reclassify({ id: moveSource.entry.id, scope: 'global' })
assert.equal(moved.ok, true)
assert.equal(moved.entry.scope, 'global')
assert.equal(moved.entry.pinned, true)
assert.equal(service.read({ scope: 'project', project: 'move-demo' }).length, 0)
assert.equal(service.read({ scope: 'global' }).some((entry) => entry.id === moveSource.entry.id), true)
const movedBack = await service.reclassify({ id: moveSource.entry.id, scope: 'project', project: 'move-demo' })
assert.equal(movedBack.ok, true)
assert.equal(movedBack.entry.scope, 'project')
assert.equal(service.read({ scope: 'global' }).some((entry) => entry.id === moveSource.entry.id), false)
assert.equal(service.read({ scope: 'project', project: 'move-demo' }).some((entry) => entry.id === moveSource.entry.id), true)

const all = service.read({ scope: 'all' })
assert.equal(all.length, 3)
const noMatch = service.search({ query: 'zzzz-no-such-memory-token' })
assert.equal(noMatch.length, 0)
const found = service.search({ query: '审批框' })
assert.equal(found.length >= 1, true)
assert.equal(found[0].id, globalWrite.entry.id)
const useBefore = found[0].useCount
const foundAgain = service.search({ query: '审批框' })
assert.equal(foundAgain[0].useCount > useBefore, true)

const feedback = service.feedback({ id: globalWrite.entry.id, signal: 'useful' })
assert.equal(feedback.ok, true)
assert.equal(feedback.entry.useCount >= 1, true)

const candidate = await service.write({ content: '今天下午可能要下雨。', scope: 'global', section: '杂项', importance: 0.3, explicit: false, sessionId: 's1' })
assert.equal(candidate.ok, true)
assert.equal(candidate.entry.status, 'candidate')
const candidatePreview = previewProjections({ store, config, projectKey: 'demo', service })
assert.equal(candidatePreview.sections.some((section) => section.text.includes('今天下午可能要下雨')), false)
const otherWrite = await service.write({ content: '其他项目专用词 zebra。', scope: 'project', project: 'other', section: '专用', importance: 0.8 })
const scopedSearch = service.search({ query: 'zebra', project: 'demo' })
assert.equal(scopedSearch.some((entry) => entry.id === otherWrite.entry.id), false)
const allScopeSearch = service.search({ query: 'zebra', scope: 'all' })
assert.equal(allScopeSearch.some((entry) => entry.id === otherWrite.entry.id), true)
const globalScopeSearch = service.search({ query: 'zebra', scope: 'global' })
assert.equal(globalScopeSearch.some((entry) => entry.id === otherWrite.entry.id), false)
const projectScopeSearch = service.search({ query: 'zebra', scope: 'project', project: 'demo' })
assert.equal(projectScopeSearch.some((entry) => entry.id === otherWrite.entry.id), false)
const candidateSearch = service.search({ query: '下雨', project: 'demo' })
assert.equal(candidateSearch.some((entry) => entry.id === candidate.entry.id), false)

// A second session rehearses the candidate once; the same session does not.
const rehearse1 = await service.write({ content: '今天下午可能要下雨。', scope: 'global', section: '杂项', importance: 0.3, explicit: false, sessionId: 's2' })
assert.equal(rehearse1.merged, true)
assert.equal(service.meta.entries[candidate.entry.id].rehearsals, 1)
assert.equal(service.meta.entries[candidate.entry.id].status, 'candidate')
await service.write({ content: '今天下午可能要下雨。', scope: 'global', section: '杂项', importance: 0.3, explicit: false, sessionId: 's2' })
assert.equal(service.meta.entries[candidate.entry.id].rehearsals, 1)
// A third distinct session pushes stability past the consolidation threshold.
const rehearse2 = await service.write({ content: '今天下午可能要下雨。', scope: 'global', section: '杂项', importance: 0.3, explicit: false, sessionId: 's3' })
assert.equal(rehearse2.promoted, true)
assert.equal(service.meta.entries[candidate.entry.id].status, 'active')
assert.equal(Number(service.meta.entries[candidate.entry.id].S) >= config.consolidateStability, true)

// Near-duplicates merge instead of creating another entry.
const mergeTarget = await service.write({ content: '发布前先跑 npm pack --dry-run，确认包内容，检查文件列表和版本号。', scope: 'project', project: 'merge-demo', section: '发布', importance: 0.8 })
const mergeSource = await service.write({ content: '发布前先跑 npm pack --dry-run，确认包内容，检查文件列表和版本信息。', scope: 'project', project: 'merge-demo', section: '发布', importance: 0.8 })
assert.equal(mergeSource.merged, true)
assert.equal(mergeSource.entry.id, mergeTarget.entry.id)
assert.equal(service.read({ scope: 'project', project: 'merge-demo' }).length, 1)

// Reference documents live as one file per name and are searchable without scope=all.
const referenceWrite = await service.write({ content: 'NapCat 端口 3001 用于 WebSocket。', scope: 'reference', name: 'demo-guide', section: '端口', importance: 0.7 })
assert.equal(referenceWrite.ok, true)
assert.equal(existsSync(join(temp, 'reference', 'demo-guide.md')), true)
assert.equal(service.reference('demo-guide').content.includes('NapCat'), true)
const referenceSearch = service.search({ query: 'WebSocket', project: 'demo' })
assert.equal(referenceSearch.some((entry) => entry.scope === 'reference' && entry.key === 'demo-guide'), true)
const referenceOnly = service.search({ query: 'WebSocket', scope: 'reference' })
assert.equal(referenceOnly.length >= 1, true)
assert.equal(service.reference('demo-guide').content.includes('NapCat'), true)
assert.equal(service.status().referenceDocs.some((doc) => doc.name === 'demo-guide'), true)

const approved = service.approve({ id: candidate.entry.id })
assert.equal(approved.ok, true)
assert.equal(approved.entry.status, 'active')

// FSRS decays with time.
{
  const meta = initialMemory(new Date('2026-01-01T00:00:00Z'))
  const later = new Date('2026-03-01T00:00:00Z')
  assert.equal(retrievability(meta, later) < retrievability(meta, new Date('2026-01-02T00:00:00Z')), true)
}

// BM25 returns the matching entry first.
{
  const entries = [
    { id: 'a', text: 'NapCat 端口 3000 和 3001' },
    { id: 'b', text: 'WPS 文档转换' },
  ]
  const results = search('NapCat 端口', entries, 5)
  assert.equal(results[0].entry.id, 'a')
}

// Write gate: explicit global beats trivial chatter.
{
  const strong = scoreCandidate({ content: '以后提交前必须先跑测试。', scope: 'global', source: 'user', importance: 0.9, explicit: true }, [], config)
  const weak = scoreCandidate({ content: '今天天气不错。', scope: 'working', source: 'model', importance: 0.05, explicit: false }, [], config)
  assert.equal(strong.probability > weak.probability, true)
}

// Project marker wins over basename.
{
  const projectDir = mkdtempSync(join(tmpdir(), 'memory-project-'))
  writeFileSync(join(projectDir, '.dsh-project'), 'stable-key\n')
  const key = resolveProjectKey(projectDir, config)
  assert.equal(key.key, 'stable-key')
  assert.equal(key.source, 'marker')
}

// Project storage is local, migrates legacy central entries, and refuses key collisions.
{
  const localData = mkdtempSync(join(tmpdir(), 'memory-local-'))
  const localConfig = normalizeConfig({ dataDir: localData })
  const localStore = createStore(localData)
  localStore.ensure()
  const localService = createService({ store: localStore, config: localConfig })
  const rootA = mkdtempSync(join(tmpdir(), 'memory-root-a-'))
  writeFileSync(join(rootA, '.dsh-project'), 'shared-key\n')
  mkdirSync(join(localData, 'projects', 'shared-key'), { recursive: true })
  writeFileSync(join(localData, 'projects', 'shared-key', 'MEMORY.md'), '## 旧项目\n\n- 中央迁移条目\n')
  const keyA = localService.projectKey(rootA)
  assert.equal(keyA, 'shared-key')
  assert.equal(existsSync(join(rootA, '.deepseek-harness', 'MEMORY.md')), true)
  assert.equal(localStore.read('project', keyA).entries.some((entry) => entry.text.includes('中央迁移条目')), true)
  assert.equal(existsSync(join(rootA, '.deepseek-harness', 'project.json')), true)
  const rootB = mkdtempSync(join(tmpdir(), 'memory-root-b-'))
  writeFileSync(join(rootB, '.dsh-project'), 'shared-key\n')
  const keyB = localService.projectKey(rootB)
  assert.notEqual(keyB, keyA)
  assert.equal(existsSync(join(rootB, '.deepseek-harness', 'MEMORY.md')), false)
}

// Archive moves the entry out of the active file.
{
  const before = service.read({ scope: 'global' }).length
  const result = await service.archive({ id: projectWrite.entry.id })
  assert.equal(result.ok, true)
  const after = service.read({ scope: 'project', project: 'demo' }).length
  assert.equal(after, 0)
  assert.equal(service.read({ scope: 'global' }).length, before)
assert.equal(service.search({ query: '部署前先跑 npm pack' }).some((entry) => entry.id === projectWrite.entry.id), false)
}

// Consolidation reports near-duplicates without editing.
{
  await service.write({ content: '提交前必须跑测试。', scope: 'global', section: '发布', importance: 0.7 })
  await service.write({ content: '提交前必须跑测试！', scope: 'global', section: '发布', importance: 0.7 })
  const report = service.consolidate()
  assert.equal(Array.isArray(report.duplicateGroups), true)
}

// Migration from a legacy global + workspace MEMORY.md, with a fake home.
{
  const fakeHome = mkdtempSync(join(tmpdir(), 'memory-home-'))
  const legacyWorkspace = mkdtempSync(join(tmpdir(), 'memory-workspace-'))
  mkdirSync(join(fakeHome, '.deepseek-harness'), { recursive: true })
  mkdirSync(join(legacyWorkspace, '.deepseek-harness'), { recursive: true })
  writeFileSync(join(fakeHome, '.deepseek-harness', 'MEMORY.md'), '## 偏好\n\n- 用户偏好跨项目记忆。\n')
  writeFileSync(join(legacyWorkspace, '.deepseek-harness', 'MEMORY.md'), '## 约定\n\n- 项目约定旧记忆。\n')
  const report = await migrateFromMemoryPalace({ store, cwd: legacyWorkspace, dryRun: false, homeDir: fakeHome })
  assert.equal(report.imported, 2)
  assert.equal(service.read({ scope: 'global' }).some((entry) => entry.text.includes('跨项目记忆')), true)
  assert.equal(service.read({ scope: 'project', project: resolveProjectKey(legacyWorkspace).key }).some((entry) => entry.text.includes('项目约定旧记忆')), true)
  const second = await migrateFromMemoryPalace({ store, cwd: legacyWorkspace, dryRun: false, homeDir: fakeHome })
  assert.equal(second.imported, 0)
  assert.equal(second.skippedDuplicates, 2)
}

console.log('core tests passed')
console.log('temp=' + temp)