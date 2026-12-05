import { sigmoid } from '../shared/text.js'
import { jaccard, tokenSet } from './bm25.js'

const WEIGHTS = {
  explicit: 2.4,
  durability: 1.8,
  novelty: 0.8,
  recurrence: 0.6,
  consequence: 1.2,
  actionability: 0.8,
  sourceTrust: 0.8,
  scopeFit: 0.4,
  bias: -3.0,
}

function sourceTrust(source) {
  if (source === 'user') return 1
  if (source === 'tool') return 0.8
  if (source === 'system') return 0.7
  return 0.45
}

function scopeFit(scope) {
  if (scope === 'global' || scope === 'project' || scope === 'reference') return 1
  return 0.3
}

function actionability(text) {
  return /(必须|不要|先|再|避免|记得|默认|always|never|should|must|avoid|prefer|remember)/i.test(text) ? 1 : 0.35
}

export function scoreCandidate(input, existing, config) {
  const text = String(input.content ?? '').trim()
  const tokens = tokenSet(text)
  let maxSimilarity = 0
  let recurrence = 0
  for (const entry of existing) {
    const similarity = jaccard(tokens, tokenSet(entry.text))
    if (similarity > maxSimilarity) maxSimilarity = similarity
    if (similarity >= 0.45) recurrence++
  }
  const importance = Number(input.importance)
  const features = {
    explicit: input.explicit === false ? 0 : 1,
    durability: Number.isFinite(importance) ? Math.min(1, Math.max(0, importance)) : 0.5,
    novelty: 1 - maxSimilarity,
    recurrence: Math.min(1, recurrence / 3),
    consequence: Number.isFinite(importance) ? Math.min(1, Math.max(0, importance)) : 0.5,
    actionability: actionability(text),
    sourceTrust: sourceTrust(input.source),
    scopeFit: scopeFit(input.scope),
  }
  let z = WEIGHTS.bias
  for (const [key, weight] of Object.entries(WEIGHTS)) {
    if (key === 'bias') continue
    z += weight * (features[key] ?? 0)
  }
  const probability = sigmoid(z)
  const writeThreshold = Number(config?.writeThreshold) || 0.65
  const candidateThreshold = Number(config?.candidateThreshold) || 0.45
  const decision = probability >= writeThreshold ? 'write' : probability >= candidateThreshold ? 'candidate' : 'drop'
  return { probability, features, decision, maxSimilarity }
}