import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { budgetClip, stripDeletedLines, toHomeShort } from './shared/text.js'
import { serializeMemory } from './shared/markdown.js'

function readText(file) {
  try { return readFileSync(file, 'utf8') } catch { return '' }
}

function section(title, raw, limit, source) {
  const text = budgetClip(raw, limit)
  return {
    title,
    source,
    chars: String(raw || '').length,
    clippedChars: String(text || '').length,
    truncated: String(raw || '').length > String(text || '').length,
    text,
  }
}

function activeText(service, scope, key) {
  const entries = service.read({ scope, project: scope === 'project' ? key : undefined, status: 'active', limit: 500 })
  const sections = []
  for (const entry of entries) {
    let section = sections.find((item) => item.title === (entry.section || '记忆'))
    if (!section) { section = { title: entry.section || '记忆', entries: [] }; sections.push(section) }
    section.entries.push({ id: entry.id, text: entry.text })
  }
  return { text: stripDeletedLines(serializeMemory(sections)), ids: entries.map((entry) => entry.id) }
}

export function previewProjections({ store, config, projectKey, service }) {
  const key = String(projectKey || '')
  const limit = Math.max(1, Number(config.maxInjectionChars) || 6000)
  const sections = []
  const persona = readText(join(store.dirs.root, 'persona.md'))
  if (persona.trim()) sections.push(section('人格', persona, Math.min(limit, 4000), join(store.dirs.root, 'persona.md')))
  const conventions = readText(join(store.dirs.root, 'conventions.md'))
  if (conventions.trim()) sections.push(section('协作约定', conventions, Math.min(limit, 3000), join(store.dirs.root, 'conventions.md')))

  const globalRaw = service ? activeText(service, 'global', null) : { text: store.read('global', null).text, ids: [] }
  if (globalRaw.text.trim()) sections.push({ ...section('全局记忆', globalRaw.text, limit, toHomeShort(store.fileFor('global', null))), ids: globalRaw.ids })
  const projectRaw = service && key ? activeText(service, 'project', key) : (key ? { text: store.read('project', key).text, ids: [] } : { text: '', ids: [] })
  if (projectRaw.text.trim()) sections.push({ ...section('项目记忆', projectRaw.text, limit, toHomeShort(key ? store.fileFor('project', key) : '')), ids: projectRaw.ids, project: key })
  if (store.listProjectKeys().length > 0 || store.listReferenceNames().length > 0) {
    const index = ['# 记忆索引', '项目：' + store.listProjectKeys().join(', '), '参考文档：' + store.listReferenceNames().join(', '), '当前项目：' + key].join('\n')
    sections.push(section('记忆索引', index, Math.min(limit, 2000), 'index'))
  }
  const totalChars = sections.reduce((sum, item) => sum + item.clippedChars, 0)
  return { project: key, budget: limit, totalChars, sections }
}
