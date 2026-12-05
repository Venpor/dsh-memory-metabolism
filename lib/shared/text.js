import { createHash } from 'node:crypto'
import { homedir } from 'node:os'
import { join } from 'node:path'

export function expandHome(input) {
  if (typeof input !== 'string') return input
  if (input === '~') return homedir()
  if (input.startsWith('~/') || input.startsWith('~\\')) return join(homedir(), input.slice(2))
  return input
}

export function toHomeShort(input) {
  if (typeof input !== 'string') return String(input ?? '')
  const home = homedir()
  if (input === home) return '~'
  if (input.startsWith(home + '\\') || input.startsWith(home + '/')) return '~' + input.slice(home.length)
  return input
}

export function todayISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return y + '-' + m + '-' + d
}

export function nowISO(date = new Date()) {
  return date.toISOString()
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export function sigmoid(value) {
  if (value >= 0) {
    const z = Math.exp(-value)
    return 1 / (1 + z)
  }
  const z = Math.exp(value)
  return z / (1 + z)
}

export function sha1(text) {
  return createHash('sha1').update(String(text), 'utf8').digest('hex')
}

export function stableId(scope, section, text) {
  const seed = [scope ?? '', section ?? '', String(text ?? '').replace(/\s+/g, ' ').trim()].join('\u0000')
  return 'm_' + sha1(seed).slice(0, 12)
}

export function slugify(value, fallback = 'project') {
  const text = String(value ?? '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}._-]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64)
  return text || fallback
}

export function messageOf(error) {
  if (!error) return 'unknown error'
  if (typeof error === 'string') return error
  return error.message || String(error)
}

export function budgetClip(text, maxChars) {
  const source = String(text ?? '')
  const limit = Math.max(200, Number(maxChars) || 0)
  if (source.length <= limit) return source
  return source.slice(0, Math.max(0, limit - 80)).trimEnd() + '\n\n…（已截断，原 ' + source.length + ' 字符）'
}

export function stripDeletedLines(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .filter((line) => !/^\s*~~.*~~\s*$/.test(line))
    .join('\n')
}

export function countChars(text) {
  return String(text ?? '').length
}

export function uniqueBy(items, keyOf) {
  const seen = new Set()
  const out = []
  for (const item of items) {
    const key = keyOf(item)
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
}