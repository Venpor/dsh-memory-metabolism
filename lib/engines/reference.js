import { search } from './bm25.js'

const MAX_CHUNK = 900

function chunksFor(name, text) {
  const lines = String(text ?? '').split(/\r?\n/)
  const chunks = []
  let section = name
  let buffer = []
  const flush = () => {
    const body = buffer.join('\n').replace(/<!--[\s\S]*?-->/g, '').trim()
    if (body !== '') {
      chunks.push({
        id: 'reference:' + name + ':' + chunks.length,
        text: body,
        section,
        scope: 'reference',
        key: name,
      })
    }
    buffer = []
  }
  for (const line of lines) {
    const heading = line.match(/^#{1,4}\s+(.+?)\s*$/)
    if (heading) {
      flush()
      section = heading[1]
      continue
    }
    buffer.push(line)
    if (line.trim() === '' && buffer.join('\n').length >= MAX_CHUNK) flush()
  }
  flush()
  if (chunks.length === 0 && String(text ?? '').trim() !== '') {
    chunks.push({ id: 'reference:' + name + ':0', text: String(text).trim(), section: name, scope: 'reference', key: name })
  }
  return chunks
}

export function searchReferences(store, query, limit = 3) {
  const entries = []
  for (const name of store.listReferenceNames()) {
    const text = store.readReference(name)
    if (String(text ?? '').trim() === '') continue
    entries.push(...chunksFor(name, text))
  }
  return search(query, entries, limit).map(({ entry, score }) => ({ ...entry, score: Number(score.toFixed(4)) }))
}
