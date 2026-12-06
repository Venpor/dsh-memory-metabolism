import assert from 'node:assert/strict'
import { search, tokenize } from '../lib/engines/bm25.js'
import { rank } from '../lib/engines/retrieve.js'
import { scoreCandidate } from '../lib/engines/write-gate.js'
import { planConsolidation } from '../lib/engines/consolidate.js'
import { initialMemory, retrievability, review } from '../lib/shared/fsrs.js'

const config = { writeThreshold: 0.65, candidateThreshold: 0.45, retrieveTopK: 8 }

const strong = scoreCandidate({ content: '以后提交前必须先跑测试。', scope: 'global', source: 'user', importance: 0.9, explicit: true }, [], config)
const chatter = scoreCandidate({ content: '今天天气不错。', scope: 'global', source: 'model', importance: 0.05, explicit: false }, [], config)
assert.equal(strong.decision, 'write')
assert.equal(chatter.decision, 'drop')
assert.equal(strong.probability > chatter.probability, true)

const cjk = tokenize('项目发布前运行测试')
assert.equal(cjk.includes('项目'), true)
assert.equal(cjk.includes('发布'), true)

const entries = [
  { id: 'a', text: 'NapCat 端口 3000 和 3001' },
  { id: 'b', text: 'WPS 文档转换' },
]
const bm25 = search('NapCat 端口', entries, 5)
assert.equal(bm25[0].entry.id, 'a')

const ranked = rank('测试 发布', [
  { id: 'one', text: '发布前必须运行测试', scope: 'project' },
  { id: 'two', text: '发布前必须运行测试 发布前必须运行测试', scope: 'project' },
  { id: 'three', text: '文档转换走 WPS', scope: 'project' },
], { entries: {} }, config)
assert.equal(ranked.length > 0, true)
assert.equal(new Set(ranked.map((item) => item.entry.id)).size, ranked.length)

const old = initialMemory(new Date('2025-01-01T00:00:00Z'))
const later = new Date('2026-01-01T00:00:00Z')
assert.equal(retrievability(old, later) < 0.2, true)
const reviewed = review(old, 4, later)
assert.equal(reviewed.S > old.S, true)
assert.equal(reviewed.lastUsed, later.toISOString())

const duplicates = planConsolidation([
  { id: 'x', text: '提交前必须跑测试。' },
  { id: 'y', text: '提交前必须跑测试！' },
  { id: 'z', text: '完全不同的内容。' },
])
assert.equal(duplicates.duplicateGroups.length, 1)
assert.equal(duplicates.duplicateGroups[0].ids.includes('x'), true)

console.log('algorithm tests passed')
