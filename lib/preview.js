import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { budgetClip, stripDeletedLines, toHomeShort } from './shared/text.js'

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

export function previewProjections({ store, config, projectKey }) {
  const key = String(projectKey || '')
  const limit = Math.max(1, Number(config.maxInjectionChars) || 6000)
  const sections = []
  const persona = readText(join(store.dirs.root, 'persona.md'))
  if (persona.trim()) sections.push(section('人格', persona, Math.min(limit, 4000), join(store.dirs.root, 'persona.md')))
  const conventions = readText(join(store.dirs.root, 'conventions.md'))
  if (conventions.trim()) sections.push(section('协作约定', conventions, Math.min(limit, 3000), join(store.dirs.root, 'conventions.md')))

  const global = store.read('global', null)
  if (global.text.trim()) {
    sections.push({ ...section('全局记忆', stripDeletedLines(global.text), limit, toHomeShort(global.file)), ids: global.entries.map((entry) => entry.id) })
  }
  const project = key ? store.read('project', key) : { text: '', file: '', entries: [] }
  if (project.text.trim()) {
    sections.push({ ...section('项目记忆', stripDeletedLines(project.text), limit, toHomeShort(project.file)), ids: project.entries.map((entry) => entry.id), project: key })
  }
  if (store.listProjectKeys().length > 0 || store.listReferenceNames().length > 0) {
    const index = ['# 记忆索引', '项目：' + store.listProjectKeys().join(', '), '参考：' + store.listReferenceNames().join(', '), '当前项目：' + key].join('\n')
    sections.push(section('记忆索引', index, Math.min(limit, 2000), 'index'))
  }
  const totalChars = sections.reduce((sum, item) => sum + item.clippedChars, 0)
  return { project: key, budget: limit, totalChars, sections }
}
