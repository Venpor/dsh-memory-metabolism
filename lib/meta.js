import { initialMemory, retrievability, review } from './shared/fsrs.js'
import { nowISO } from './shared/text.js'

export function loadMeta(store) {
  const doc = store.readMeta()
  return {
    version: 1,
    entries: doc.entries && typeof doc.entries === 'object' ? doc.entries : {},
    projects: doc.projects && typeof doc.projects === 'object' ? doc.projects : {},
  }
}

export function saveMeta(store, meta) {
  store.writeMeta(meta)
}

export function metaFor(meta, entry) {
  const current = meta.entries[entry.id]
  if (current) return current
  const created = initialMemory()
  const next = {
    ...created,
    id: entry.id,
    scope: entry.scope,
    section: entry.section,
    type: 'fact',
    source: 'user',
  }
  meta.entries[entry.id] = next
  return next
}

export function syncMeta(meta, entries) {
  for (const entry of entries) {
    const current = meta.entries[entry.id]
    if (!current) {
      metaFor(meta, entry)
      continue
    }
    current.scope = entry.scope
    current.section = entry.section
    current.updated = current.updated || nowISO()
  }
  return meta
}

export function isPinned(entry, item, config = {}) {
  if (item?.pinned === true) return true
  return entry?.scope === 'global' && item?.pinned !== false && config.globalNoForget !== false
}

export function statusOf(meta, entry, config = {}) {
  if (entry?.scope === 'archive') return 'archived'
  const item = metaFor(meta, entry)
  if (item.excluded === true) return 'excluded'
  if (item.status === 'archived' || item.status === 'disputed' || item.status === 'candidate') return item.status
  if (isPinned(entry, item, config)) return 'active'
  const retention = retrievability(item)
  const threshold = Number(config.archiveRetrievability) || 0.2
  if (retention < threshold && Number(item.importance) < 0.65) return 'fading'
  return 'active'
}

export function recordUse(meta, ids, now = new Date()) {
  for (const id of ids) {
    const item = meta.entries[id]
    if (!item) continue
    Object.assign(item, review(item, 3, now))
    item.trustAlpha = (Number(item.trustAlpha) || 2) + 1
  }
}

export function feedback(meta, id, signal, now = new Date()) {
  const item = meta.entries[id]
  if (!item) return null
  if (signal === 'useful') {
    Object.assign(item, review(item, 4, now))
    item.trustAlpha = (Number(item.trustAlpha) || 2) + 1
  } else if (signal === 'not_useful') {
    Object.assign(item, review(item, 2, now))
    item.trustBeta = (Number(item.trustBeta) || 1) + 1
  } else if (signal === 'wrong') {
    Object.assign(item, review(item, 1, now))
    item.trustBeta = (Number(item.trustBeta) || 1) + 2
    item.status = 'disputed'
  } else {
    return null
  }
  item.feedbackUpdated = now.toISOString()
  return item
}

export function archive(meta, id) {
  const item = meta.entries[id]
  if (!item) return null
  item.status = 'archived'
  item.updated = nowISO()
  return item
}
