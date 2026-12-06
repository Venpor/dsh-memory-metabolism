import { search, maxScore, tokenSet, jaccard } from './bm25.js'
import { retrievability } from '../shared/fsrs.js'
import { isPinned } from '../meta.js'

function trustOf(meta) {
  const alpha = Math.max(0, Number(meta?.trustAlpha) || 2)
  const beta = Math.max(0, Number(meta?.trustBeta) || 1)
  return alpha / (alpha + beta)
}

export function rank(query, entries, metaIndex, config = {}) {
  const topK = Math.max(1, Number(config.retrieveTopK) || 8)
  const now = new Date()
  const bm25 = search(query, entries, Math.max(20, topK * 4))
  const max = maxScore(bm25) || 1
  const byId = new Map(entries.map((entry) => [entry.id, entry]))
  const candidates = []

  for (const item of bm25) {
    const entry = item.entry
    if (entry.scope === 'archive') continue
    const meta = metaIndex?.entries?.[entry.id] ?? {}
    if (meta.excluded === true || meta.status === 'archived' || meta.status === 'disputed' || meta.status === 'candidate') continue
    const relevance = item.score / max
    const retention = retrievability(meta, now)
    const importance = Number(meta.importance) || 0.5
    const trust = trustOf(meta)
    const pin = isPinned(entry, meta, config) ? 1 : 0
    const score = 0.50 * relevance + 0.15 * retention + 0.15 * importance + 0.10 * trust + 0.10 * pin
    candidates.push({ entry, score, parts: { relevance, retention, importance, trust, pin } })
  }

  if (candidates.length === 0) {
    for (const entry of entries) {
      if (entry.scope === 'archive') continue
      const meta = metaIndex?.entries?.[entry.id] ?? {}
      if (entry.scope !== 'global' && meta.pinned === true && meta.excluded !== true && meta.status !== 'candidate' && meta.status !== 'archived' && meta.status !== 'disputed') {
        candidates.push({ entry, score: 1, parts: { relevance: 0, retention: retrievability(meta, now), importance: Number(meta.importance) || 0.5, trust: trustOf(meta), pin: 1 } })
      }
    }
  }

  candidates.sort((a, b) => b.score - a.score)
  const selected = []
  const lambda = 0.72
  const pool = candidates.slice(0, Math.max(topK * 4, topK))
  while (selected.length < topK && pool.length > 0) {
    let bestIndex = 0
    let bestValue = -Infinity
    for (let i = 0; i < pool.length; i++) {
      const item = pool[i]
      const tokens = tokenSet(item.entry.text)
      let redundancy = 0
      for (const chosen of selected) {
        redundancy = Math.max(redundancy, jaccard(tokens, tokenSet(chosen.entry.text)))
      }
      const value = lambda * item.score - (1 - lambda) * redundancy
      if (value > bestValue) {
        bestValue = value
        bestIndex = i
      }
    }
    selected.push(pool.splice(bestIndex, 1)[0])
  }
  return selected
}

export function traceEntry(item) {
  return {
    id: item.entry.id,
    section: item.entry.section,
    scope: item.entry.scope,
    score: Number(item.score.toFixed(4)),
    parts: item.parts,
    preview: String(item.entry.text).slice(0, 160),
  }
}
