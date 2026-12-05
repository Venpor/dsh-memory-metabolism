const LATIN_STOP = new Set(['the', 'a', 'an', 'and', 'or', 'to', 'of', 'in', 'on', 'for', 'is', 'are', 'was', 'were', 'be', 'it', 'this', 'that', 'with', 'as', 'at', 'by', 'from'])

export function tokenize(text) {
  const source = String(text ?? '').toLowerCase()
  const tokens = []
  for (const word of source.match(/[a-z0-9][a-z0-9_./:-]*/g) ?? []) {
    if (!LATIN_STOP.has(word)) tokens.push(word)
  }
  for (const run of source.match(/[\u3400-\u9fff]+/g) ?? []) {
    tokens.push(run)
    for (let i = 0; i < run.length - 1; i++) tokens.push(run.slice(i, i + 2))
  }
  return tokens
}

export function tokenSet(text) {
  return new Set(tokenize(text))
}

export function jaccard(left, right) {
  if (left.size === 0 || right.size === 0) return 0
  let intersection = 0
  for (const token of left) if (right.has(token)) intersection++
  return intersection / (left.size + right.size - intersection)
}

function buildIndex(entries) {
  const docs = entries.map((entry) => {
    const tokens = tokenize(entry.text)
    const tf = new Map()
    for (const token of tokens) tf.set(token, (tf.get(token) ?? 0) + 1)
    return { entry, tokens, tf, length: tokens.length }
  })
  const df = new Map()
  for (const doc of docs) {
    for (const token of new Set(doc.tokens)) df.set(token, (df.get(token) ?? 0) + 1)
  }
  const avgdl = docs.length === 0 ? 0 : docs.reduce((sum, doc) => sum + doc.length, 0) / docs.length
  return { docs, df, avgdl }
}

export function search(query, entries, topK = 8) {
  const index = buildIndex(entries)
  if (index.docs.length === 0) return []
  const terms = tokenize(query)
  if (terms.length === 0) return []
  const N = index.docs.length
  const k1 = 1.2
  const b = 0.75
  const scores = []
  for (const doc of index.docs) {
    let score = 0
    for (const term of terms) {
      const freq = doc.tf.get(term) ?? 0
      if (freq === 0) continue
      const n = index.df.get(term) ?? 0
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5))
      const denom = freq + k1 * (1 - b + b * (doc.length / Math.max(1, index.avgdl)))
      score += idf * ((freq * (k1 + 1)) / denom)
    }
    if (score > 0) scores.push({ entry: doc.entry, score })
  }
  scores.sort((a, b) => b.score - a.score)
  return scores.slice(0, Math.max(1, topK))
}

export function maxScore(results) {
  return results.reduce((max, item) => Math.max(max, item.score), 0)
}
