import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { parseMemory } from './shared/markdown.js'
import { resolveProjectKey } from './project.js'
import { stableId } from './shared/text.js'

function readText(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

function normalized(text) {
  return String(text ?? '').replace(/\s+/g, ' ').trim().toLowerCase()
}

function sourceFiles(cwd, home = homedir()) {
  const project = resolveProjectKey(cwd).key
  return [
    { file: join(home, '.deepseek-harness', 'MEMORY.md'), scope: 'global', key: 'global' },
    { file: join(cwd, '.deepseek-harness', 'MEMORY.md'), scope: 'project', key: project },
    { file: join(cwd, '.deepseek-harness', 'memory', 'MEMORY.md'), scope: 'project', key: project },
    { file: join(cwd, '.workbuddy', 'memory', 'MEMORY.md'), scope: 'project', key: project },
    { file: join(cwd, '.codebuddy', 'memory', 'MEMORY.md'), scope: 'project', key: project },
  ]
}

export async function migrateFromMemoryPalace({ store, cwd, dryRun = true, homeDir = homedir() }) {
  const report = { dryRun, sources: [], imported: 0, skippedDuplicates: 0, previews: [] }
  for (const source of sourceFiles(cwd, homeDir)) {
    if (!existsSync(source.file)) {
      report.sources.push({ file: source.file, exists: false, entries: 0 })
      continue
    }
    const text = readText(source.file)
    const parsed = parseMemory(text, { scope: source.scope === 'project' ? 'project:' + source.key : 'global' })
    report.sources.push({ file: source.file, exists: true, entries: parsed.entries.length, scope: source.scope, key: source.key })
    const existing = store.read(source.scope, source.key === 'global' ? null : source.key).entries
    const seen = new Set(existing.map((entry) => normalized(entry.text)))
    for (const entry of parsed.entries) {
      const key = normalized(entry.text)
      if (seen.has(key)) {
        report.skippedDuplicates++
        continue
      }
      seen.add(key)
      const id = stableId(source.scope === 'project' ? 'project:' + source.key : 'global', entry.section, entry.text)
      if (!dryRun) {
        await store.appendEntry(source.scope, source.key === 'global' ? null : source.key, { id, text: entry.text, section: entry.section })
      }
      report.imported++
      if (report.previews.length < 12) {
        report.previews.push({ scope: source.scope, key: source.key, section: entry.section, id, text: entry.text.slice(0, 180) })
      }
    }
  }
  return report
}

export function importPersona({ store, dryRun = true, homeDir = homedir() }) {
  const home = homeDir
  const source = join(home, '.agents', 'AGENTS.md')
  const target = join(store.dirs.root, 'persona.md')
  if (!existsSync(source)) return { ok: false, reason: '~/.agents/AGENTS.md not found' }
  if (existsSync(target)) return { ok: false, reason: 'persona.md already exists' }
  if (!dryRun) {
    store.ensure()
    const text = readText(source)
    // Deliberately keep the exact source; the user can edit it later.
    writeFileSync(target, text, 'utf8')
  }
  return { ok: true, source, target, dryRun }
}