import { stableId } from './text.js'

const SECTION_RE = /^##\s+(.+?)\s*$/
const ID_RE = /^<!--\s*id:\s*([A-Za-z0-9_-]+)\s*-->\s*$/
const ENTRY_RE = /^\s*-\s+(.*)$/

function blankEntry() {
  return { id: null, text: '', section: null }
}

function flush(sections, current) {
  if (!current || current.id === null || String(current.text).trim() === '') return
  const section = current.section ?? '项目约定'
  let target = sections.find((item) => item.title === section)
  if (target === undefined) {
    target = { title: section, entries: [] }
    sections.push(target)
  }
  target.entries.push({ id: current.id, text: String(current.text).trimEnd() })
}

/**
 * Parse a memory Markdown file into sections and entries.
 * Supports files with or without hidden id comments.
 */
export function parseMemory(text, options = {}) {
  const scope = options.scope ?? 'global'
  const lines = String(text ?? '').split(/\r?\n/)
  const sections = []
  let section = '项目约定'
  let pendingId = null
  let current = null

  for (const line of lines) {
    const sectionMatch = line.match(SECTION_RE)
    if (sectionMatch) {
      flush(sections, current)
      current = null
      pendingId = null
      section = sectionMatch[1].trim()
      continue
    }
    const idMatch = line.match(ID_RE)
    if (idMatch) {
      flush(sections, current)
      current = null
      pendingId = idMatch[1]
      continue
    }
    const entryMatch = line.match(ENTRY_RE)
    if (entryMatch) {
      flush(sections, current)
      current = blankEntry()
      current.id = pendingId ?? stableId(scope, section, entryMatch[1].trim())
      current.section = section
      current.text = entryMatch[1]
      pendingId = null
      continue
    }
    if (current !== null) {
      if (line.trim() === '') {
        if (current.text !== '' && !current.text.endsWith('\n')) current.text += '\n'
      } else {
        current.text += (current.text === '' ? '' : '\n') + line.replace(/^\s{1,4}/, '')
      }
    }
  }
  flush(sections, current)

  const entries = []
  for (const item of sections) {
    for (const entry of item.entries) {
      entries.push({ ...entry, section: item.title, scope })
    }
  }
  return { sections, entries }
}

export function entryBlock(entry) {
  const lines = String(entry.text ?? '').split(/\r?\n/)
  const head = '- ' + (lines.shift() ?? '')
  const tail = lines.map((line) => (line === '' ? '' : '  ' + line))
  return ['<!-- id: ' + entry.id + ' -->', head, ...tail].join('\n')
}

export function serializeMemory(sections) {
  const chunks = []
  for (const section of sections) {
    if (!section.entries || section.entries.length === 0) continue
    chunks.push('## ' + section.title)
    for (const entry of section.entries) {
      chunks.push(entryBlock(entry))
    }
  }
  return chunks.join('\n\n') + (chunks.length > 0 ? '\n' : '')
}

export function upsertEntry(sections, entry) {
  let target = sections.find((item) => item.title === entry.section)
  if (target === undefined) {
    target = { title: entry.section ?? '项目约定', entries: [] }
    sections.push(target)
  }
  const index = target.entries.findIndex((item) => item.id === entry.id)
  if (index >= 0) target.entries[index] = { id: entry.id, text: entry.text }
  else target.entries.push({ id: entry.id, text: entry.text })
  return sections
}

export function removeEntry(sections, id) {
  for (const section of sections) {
    const index = section.entries.findIndex((item) => item.id === id)
    if (index >= 0) {
      section.entries.splice(index, 1)
      return true
    }
  }
  return false
}
