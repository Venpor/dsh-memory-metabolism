import { existsSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, parse, resolve } from 'node:path'
import { slugify } from './shared/text.js'

const MARKERS = ['.dsh-project', '.memory-metabolism-project']

function readMarker(file) {
  try {
    const raw = readFileSync(file, 'utf8').trim()
    if (raw === '') return null
    const first = raw.split(/\r?\n/)[0].trim()
    if (first === '' || first.length > 80) return null
    return slugify(first)
  } catch {
    return null
  }
}

function* walkUp(start) {
  let current = resolve(start)
  const root = parse(current).root
  while (true) {
    yield current
    if (current === root) return
    const parent = dirname(current)
    if (parent === current) return
    current = parent
  }
}

export function resolveProjectKey(cwd, config = {}) {
  const base = cwd ? resolve(cwd) : process.cwd()
  for (const dir of walkUp(base)) {
    for (const marker of MARKERS) {
      const file = join(dir, marker)
      if (existsSync(file)) {
        const key = readMarker(file)
        if (key !== null) return { key, source: 'marker', file, root: dir }
      }
    }
  }

  const mappings = Array.isArray(config.projectMap) ? config.projectMap : []
  for (const item of mappings) {
    if (!item || typeof item !== 'object') continue
    if (typeof item.prefix === 'string' && base.toLowerCase().startsWith(resolve(item.prefix).toLowerCase())) {
      return { key: slugify(item.key), source: 'config', root: base }
    }
    if (typeof item.pattern === 'string') {
      try {
        if (new RegExp(item.pattern).test(base)) return { key: slugify(item.key), source: 'config' }
      } catch {
        // ignore malformed patterns
      }
    }
  }

  for (const dir of walkUp(base)) {
    if (existsSync(join(dir, '.git'))) {
      return { key: slugify(basename(dir)), source: 'git', root: dir }
    }
  }

  return { key: slugify(basename(base)), source: 'basename', root: base }
}

export function projectDisplayName(key, cwd) {
  if (cwd) return basename(resolve(cwd))
  return key
}