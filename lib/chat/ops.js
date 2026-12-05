function text(value) {
  return String(value ?? '').trim()
}

function clampImportance(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.min(1, Math.max(0, number)) : 0.5
}

export async function applyMemoryOperations({ service, operations, defaultProject }) {
  if (!Array.isArray(operations) || operations.length === 0) return { ok: true, results: [] }
  const results = []
  for (const operation of operations.slice(0, 30)) {
    try {
      if (operation?.op === 'add') {
        const content = text(operation.content)
        if (!content) {
          results.push({ op: 'add', ok: false, error: 'content is empty' })
          continue
        }
        const scope = ['global', 'project'].includes(operation.scope) ? operation.scope : 'project'
        const result = await service.write({
          content,
          scope,
          project: scope === 'project' ? (text(operation.project) || defaultProject) : undefined,
          section: text(operation.section) || undefined,
          type: text(operation.type) || 'fact',
          importance: clampImportance(operation.importance),
          source: 'model',
          explicit: true,
        })
        results.push({
          op: 'add',
          ok: result.ok,
          id: result.entry?.id,
          created: result.created !== false,
          status: result.entry?.status,
          error: result.error,
        })
        continue
      }
      if (operation?.op === 'update') {
        const id = text(operation.id)
        const next = text(operation.text)
        if (!id || !next) {
          results.push({ op: 'update', ok: false, error: 'id and text are required' })
          continue
        }
        const result = await service.update({ id, text: next, section: text(operation.section) || undefined })
        results.push({ op: 'update', ok: result.ok, id, error: result.error })
        continue
      }
      if (operation?.op === 'archive') {
        const id = text(operation.id)
        if (!id) {
          results.push({ op: 'archive', ok: false, error: 'id is required' })
          continue
        }
        const result = await service.archive({ id })
        results.push({ op: 'archive', ok: result.ok, id, error: result.error })
        continue
      }
      if (operation?.op === 'merge') {
        const ids = Array.isArray(operation.ids) ? operation.ids.map(text).filter(Boolean).slice(0, 8) : []
        const content = text(operation.content)
        if (ids.length < 2 || !content) {
          results.push({ op: 'merge', ok: false, error: 'merge needs at least two ids and content' })
          continue
        }
        const [canonical, ...rest] = ids
        const updated = await service.update({ id: canonical, text: content, section: text(operation.section) || undefined })
        if (!updated.ok) {
          results.push({ op: 'merge', ok: false, id: canonical, error: updated.error })
          continue
        }
        const archived = []
        for (const id of rest) {
          const result = await service.archive({ id })
          archived.push({ id, ok: result.ok, error: result.error })
        }
        results.push({ op: 'merge', ok: true, id: canonical, archived })
        continue
      }
      results.push({ op: String(operation?.op ?? ''), ok: false, error: 'unknown operation' })
    } catch (error) {
      results.push({ op: String(operation?.op ?? ''), ok: false, error: error?.message || String(error) })
    }
  }
  return { ok: true, results }
}
