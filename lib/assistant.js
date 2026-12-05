import { clamp } from './shared/text.js'

const MAX_DOCUMENT_CHARS = 200_000

const SYSTEM = [
  'You are the memory organizer inside DeepSeek Harness.',
  'You receive the current memory index and a user document or instruction.',
  'Propose only changes supported by the document or instruction; never invent facts.',
  'Return strict JSON, no markdown fences and no text outside the JSON object.',
  'Shape:',
  '{"reply":"short answer in the user language","operations":[]}',
  'Operation shapes:',
  '{"op":"add","scope":"global|project|reference","project":"optional project key","section":"...","content":"one durable entry","type":"fact|preference|decision|pitfall|convention|reference","importance":0.0}',
  '{"op":"update","id":"m_...","text":"...","section":"optional new section"}',
  '{"op":"archive","id":"m_...","reason":"why it no longer applies"}',
  '{"op":"merge","ids":["m_a","m_b"],"content":"merged entry","section":"..."}',
  'If nothing should change, return operations: [].',
  'Be conservative: a document can be long, but memory entries should be short, atomic and durable.',
].join('\n')

function clampDocument(text) {
  const value = String(text ?? '')
  if (value.length <= MAX_DOCUMENT_CHARS) return value
  return value.slice(0, MAX_DOCUMENT_CHARS) + '\n\n[document truncated at ' + MAX_DOCUMENT_CHARS + ' characters]'
}

export function buildMemoryIndex(entries, projects, currentProject) {
  const lines = []
  lines.push('Projects: ' + (projects.length ? projects.join(', ') : 'none'))
  lines.push('Current project: ' + (currentProject || 'unknown'))
  lines.push('Entries: ' + entries.length)
  for (const entry of entries.slice(0, 80)) {
    const scope = entry.scope === 'project' ? 'project:' + entry.key : entry.scope
    lines.push([entry.id, scope, entry.section, String(entry.text).replace(/\s+/g, ' ').slice(0, 180)].join(' | '))
  }
  if (entries.length > 80) lines.push('… ' + (entries.length - 80) + ' more entries omitted; use ids from the visible set only.')
  return lines.join('\n')
}

export function buildUserPrompt({ message, document, index, currentProject, history }) {
  const parts = []
  if (Array.isArray(history) && history.length > 0) {
    parts.push('[recent conversation]')
    for (const turn of history.slice(-10)) {
      const role = turn?.role === 'assistant' ? 'assistant' : 'user'
      const text = String(turn?.text ?? '').trim().slice(0, 2000)
      if (text) parts.push(role + ': ' + text)
    }
    parts.push('')
  }
  parts.push('[memory index]')
  parts.push(index)
  if (currentProject) parts.push('\n[default project key]\n' + currentProject)
  if (document) {
    parts.push('\n[document]')
    parts.push(clampDocument(document))
  }
  parts.push('\n[user instruction]')
  parts.push(String(message ?? '').trim() || 'Import the document into memory and organize it.')
  return parts.join('\n')
}

export function parseAssistantResponse(text) {
  const raw = String(text ?? '').trim()
  if (raw === '') return { reply: '', operations: [], errors: ['empty model response'] }
  const withoutFence = raw.replace(/^\`\`\`(?:json)?\s*/i, '').replace(/\s*\`\`\`$/i, '').trim()
  const start = withoutFence.indexOf('{')
  const end = withoutFence.lastIndexOf('}')
  if (start < 0 || end <= start) return { reply: raw.slice(0, 2000), operations: [], errors: ['model did not return JSON'] }
  let doc
  try { doc = JSON.parse(withoutFence.slice(start, end + 1)) } catch (error) {
    return { reply: raw.slice(0, 2000), operations: [], errors: ['invalid JSON: ' + error.message] }
  }
  const reply = typeof doc.reply === 'string' ? doc.reply.trim() : ''
  const operations = []
  const errors = []
  const list = Array.isArray(doc.operations) ? doc.operations : []
  for (const item of list.slice(0, 30)) {
    const op = String(item?.op ?? '')
    if (op === 'add') {
      const content = String(item.content ?? '').trim()
      if (!content) { errors.push('add without content'); continue }
      const scope = ['global', 'project', 'reference'].includes(item.scope) ? item.scope : 'project'
      operations.push({
        op: 'add',
        scope,
        project: scope === 'project' ? String(item.project ?? '').trim() || undefined : undefined,
        section: String(item.section ?? '').trim() || '整理导入',
        content: content.slice(0, 4000),
        type: String(item.type ?? 'fact').trim() || 'fact',
        importance: clamp(Number(item.importance) || 0.5, 0, 1),
      })
      continue
    }
    if (op === 'update') {
      const id = String(item.id ?? '').trim()
      const text = String(item.text ?? '').trim()
      if (!id || !text) { errors.push('update needs id and text'); continue }
      operations.push({ op: 'update', id, text: text.slice(0, 4000), section: String(item.section ?? '').trim() || undefined })
      continue
    }
    if (op === 'archive') {
      const id = String(item.id ?? '').trim()
      if (!id) { errors.push('archive needs id'); continue }
      operations.push({ op: 'archive', id, reason: String(item.reason ?? '').trim() })
      continue
    }
    if (op === 'merge') {
      const ids = Array.isArray(item.ids) ? item.ids.map((id) => String(id).trim()).filter(Boolean).slice(0, 8) : []
      const text = String(item.content ?? '').trim()
      if (ids.length < 2 || !text) { errors.push('merge needs at least two ids and content'); continue }
      operations.push({ op: 'merge', ids, content: text.slice(0, 4000), section: String(item.section ?? '').trim() || undefined })
      continue
    }
    errors.push('unknown op: ' + op)
  }
  return { reply: reply || '没有需要修改的记忆。', operations, errors }
}

export async function resolveAssistantModel(ctx, config, service) {
  const configured = String(config?.assistantModel ?? '').trim()
  if (configured) {
    if (configured.includes('/')) {
      const [provider, ...rest] = configured.split('/')
      return { provider: provider.trim(), model: rest.join('/').trim() }
    }
    const providers = typeof ctx.llm?.listProviders === 'function' ? ctx.llm.listProviders() : []
    for (const provider of providers ?? []) {
      try {
        const models = await ctx.llm.listModels(provider.id)
        const match = (models ?? []).find((model) => model.id === configured)
        if (match) return { provider: match.provider ?? provider.id, model: match.id }
      } catch { /* provider has no list */ }
    }
    return { provider: configured.split('/')[0], model: configured }
  }
  const last = service?.lastModel?.()
  if (last?.provider && last?.model) return last
  const providers = typeof ctx.llm?.listProviders === 'function' ? ctx.llm.listProviders() : []
  for (const provider of providers ?? []) {
    try {
      const models = await ctx.llm.listModels(provider.id)
      const match = (models ?? []).find((model) => !/embed|vision|image|speech|tts/i.test(model.id))
      if (match) return { provider: match.provider ?? provider.id, model: match.id }
    } catch { /* skip */ }
  }
  return null
}

export async function runAssistant({ ctx, service, config, message, document, project, history }) {
  const text = String(message ?? '').trim()
  if (text === '' && String(document ?? '').trim() === '') {
    return { ok: false, error: 'message or document is required' }
  }
  const limit = Math.min(MAX_DOCUMENT_CHARS, Number(config?.assistantMaxInputChars) || MAX_DOCUMENT_CHARS)
  if (String(document ?? '').length > limit) {
    return { ok: false, error: 'document is too large (limit ' + limit + ' characters)' }
  }
  const model = await resolveAssistantModel(ctx, config, service)
  if (!model) return { ok: false, error: 'no model available; set assistantModel in Settings or open a session once' }

  const entries = service.allEntries().filter((entry) => entry.scope !== 'archive')
  const projects = service.store.listProjectKeys()
  const currentProject = project || service.status().lastProject || service.projectKey(undefined)
  const index = buildMemoryIndex(entries, projects, currentProject)
  const prompt = buildUserPrompt({ message: text, document, index, currentProject, history })

  try {
    const { createUserMessage } = await import('@deepseek-ai/dsh-llm')
    let output = ''
    const stream = ctx.llm.stream({
      provider: model.provider,
      model: model.model,
      system: SYSTEM,
      messages: [createUserMessage({
        content: [{ type: 'text', text: prompt }],
        source: { kind: 'plugin:dsh-memory-metabolism' },
      })],
      purpose: 'memory-organizer',
      signal: AbortSignal.timeout(90_000),
    })
    for await (const chunk of stream) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') output += chunk.text
      else if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') {
        throw new Error(chunk.reason?.failure?.message || 'model call failed')
      }
    }
    if (output.trim() === '') return { ok: false, error: 'model returned no text' }
    const parsed = parseAssistantResponse(output)
    return {
      ok: true,
      model: model.provider + '/' + model.model,
      reply: parsed.reply,
      operations: parsed.operations,
      warnings: parsed.errors,
      raw: output.slice(0, 4000),
    }
  } catch (error) {
    return { ok: false, error: error?.message || String(error) }
  }
}

export async function applyOperations({ service, operations, defaultProject }) {
  if (!Array.isArray(operations) || operations.length === 0) return { ok: true, results: [] }
  const results = []
  for (const operation of operations.slice(0, 50)) {
    try {
      if (operation.op === 'add') {
        const result = await service.write({
          content: operation.content,
          scope: operation.scope,
          project: operation.project || defaultProject,
          section: operation.section,
          type: operation.type,
          importance: operation.importance,
          source: 'model',
          explicit: true,
        })
        results.push({ op: 'add', ok: result.ok, id: result.entry?.id, error: result.error })
        continue
      }
      if (operation.op === 'update') {
        const result = await service.update({ id: operation.id, text: operation.text, section: operation.section })
        results.push({ op: 'update', ok: result.ok, id: operation.id, error: result.error })
        continue
      }
      if (operation.op === 'archive') {
        const result = await service.archive({ id: operation.id })
        results.push({ op: 'archive', ok: result.ok, id: operation.id, error: result.error })
        continue
      }
      if (operation.op === 'merge') {
        const [canonical, ...rest] = operation.ids
        const updated = await service.update({ id: canonical, text: operation.content, section: operation.section })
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
      results.push({ op: operation.op, ok: false, error: 'unknown operation' })
    } catch (error) {
      results.push({ op: operation.op, ok: false, error: error?.message || String(error) })
    }
  }
  return { ok: true, results }
}