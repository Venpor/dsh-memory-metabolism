import { jaccard, tokenSet } from './bm25.js'

export function findDuplicateGroups(entries, threshold = 0.72) {
  const used = new Set()
  const groups = []
  for (let i = 0; i < entries.length; i++) {
    if (used.has(i)) continue
    const group = [i]
    const base = tokenSet(entries[i].text)
    for (let j = i + 1; j < entries.length; j++) {
      if (used.has(j)) continue
      if (jaccard(base, tokenSet(entries[j].text)) >= threshold) {
        group.push(j)
        used.add(j)
      }
    }
    if (group.length > 1) {
      used.add(i)
      group.sort((a, b) => String(entries[b].text).length - String(entries[a].text).length)
      groups.push({
        canonical: entries[group[0]].id,
        ids: group.map((index) => entries[index].id),
        previews: group.map((index) => String(entries[index].text).slice(0, 200)),
      })
    }
  }
  return groups
}

export function planConsolidation(entries) {
  const groups = findDuplicateGroups(entries)
  return {
    duplicateGroups: groups,
    totalEntries: entries.length,
    duplicateEntries: groups.reduce((sum, group) => sum + group.ids.length - 1, 0),
    note: groups.length === 0 ? 'No near-duplicate entries found.' : 'Review groups and merge manually; nothing was changed.',
  }
}
