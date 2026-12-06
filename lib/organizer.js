import { resolveChatModel } from './chat/model.js'

const TURN_BUFFER_MAX = 40
const PROPOSAL_MAX = 5
const MIN_CONTENT = 8
const MAX_CONTENT = 600

function clip(value, length) {
  const text = String(value ?? '')
  return text.length > length ? text.slice(0, length) + '\n[truncated]' : text
}

function extractText(event) {
  try {
    const data = event?.data ?? {}
    const content = data.message?.content ?? data.content ?? data.text
    let output = ''
    if (typeof content === 'string') output = content
    else if (Array.isArray(content)) {
      output = content.map((block) => {
        if (!block || typeof block.text !== 'string') return ''
        if (/^Current runtime context\./i.test(block.text)) return ''
        return block.text
      }).join('\n')
    } else if (content && typeof content === 'object') output = JSON.stringify(content)
    return output.replace(/<system-reminder[\s\S]*?<\/system-reminder>/gi, '').trim()
  } catch {
    return ''
  }
}

function stripFence(text) {
  return String(text || '').replace(/^\s*```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '').trim()
}

export function parseProposals(text) {
  const raw = stripFence(text)
  if (!raw) return []
  const start = raw.indexOf('[')
  const end = raw.lastIndexOf(']')
  if (start < 0 || end < start) return []
  let parsed
  try { parsed = JSON.parse(raw.slice(start, end + 1)) } catch { return [] }
  if (!Array.isArray(parsed)) return []
  return parsed.filter((item) => item && typeof item.content === 'string' && item.content.trim().length >= MIN_CONTENT)
}

function normalizeProposal(item) {
  const content = String(item.content || '').trim().slice(0, MAX_CONTENT)
  if (content.length < MIN_CONTENT) return null
  const scope = item.scope === 'global' ? 'global' : 'project'
  const section = String(item.section || (scope === 'global' ? '用户偏好' : '项目约定')).trim().slice(0, 60)
  const type = ['fact', 'preference', 'decision', 'pitfall', 'convention', 'reference'].includes(item.type) ? item.type : 'fact'
  const importance = Math.max(0, Math.min(1, Number(item.importance) || 0.5))
  return { content, scope, section, type, importance }
}

function systemPrompt() {
  return [
    '你是后台记忆整理器，只负责从来回对话中提炼长期有效的记忆。',
    '只输出 JSON 数组，不要 Markdown、解释或代码围栏。',
    '每一项格式：{"content":"一句结论先行的事实/偏好/决策/踩坑/约定","scope":"project|global","section":"章节名","type":"fact|preference|decision|pitfall|convention","importance":0..1}',
    '规则：宁少勿多；不写对话流水、工具输出、一次性状态、密钥、密码、token、临时路径；不写已经显而易见的内容；没有值得记的就输出 []。',
    '用户明确说“记住/记下”的内容才值得高置信；其余只作为候选。',
    '项目事实用 project；跨项目偏好或硬约束用 global。',
  ].join('\n')
}

function sessionProject(service, session) {
  const cwd = session?.header?.cwd
  if (cwd) {
    try { return service.projectKey(cwd) } catch { /* fall through */ }
  }
  return service.status().lastProject || ''
}

export function createAutoOrganizer({ ctx, service, store, config, host }) {
  const buffers = new Map()
  const timers = new Map()
  const running = new Set()
  let lastState = store.readOrganizer?.() || {}

  function recordState(state) {
    lastState = state
    try { store.writeOrganizer?.(state) } catch { /* diagnostics only */ }
  }

  function recordError(stage, message, meta = {}) {
    try { store.appendError?.({ stage, message: String(message || '').slice(0, 1200), ...meta }) } catch { /* diagnostics only */ }
  }

  function bucketOf(sid) {
    const id = sid || '__nosession__'
    let bucket = buffers.get(id)
    if (!bucket) {
      bucket = { items: [], session: null }
      buffers.set(id, bucket)
    }
    return bucket
  }

  function push(session, event) {
    const type = event?.type
    if (type !== 'user/message' && type !== 'assistant/message' && type !== 'tool/result') return
    if (type === 'user/message') {
      const sourceKind = event?.data?.source?.kind
      if (sourceKind && sourceKind !== 'user') return
    }
    const text = extractText(event)
    if (!text.trim()) return
    const sid = session?.id || '__nosession__'
    const bucket = bucketOf(sid)
    bucket.session = session || bucket.session
    if (type === 'user/message' && bucket.items.length > 0) {
      const previous = bucket.items
      bucket.items = []
      clearTimeout(timers.get(sid))
      timers.delete(sid)
      void settle(sid, { items: previous, session: bucket.session })
    }
    bucket.items.push({ role: type === 'tool/result' ? 'tool' : type === 'user/message' ? 'user' : 'assistant', text })
    const total = bucket.items.reduce((sum, item) => sum + item.text.length, 0)
    if (bucket.items.length > TURN_BUFFER_MAX || total > config.autoOrganizeMaxChars) {
      bucket.items = bucket.items.slice(-Math.min(TURN_BUFFER_MAX, 12))
    }
  }

  function schedule(sid) {
    if (!config.autoOrganize) return
    const id = sid || '__nosession__'
    const previous = timers.get(id)
    if (previous) clearTimeout(previous)
    const delay = Math.max(100, Number(config.autoOrganizeDelayMs) || 2500)
    const timer = setTimeout(() => {
      timers.delete(id)
      void settle(id)
    }, delay)
    timer.unref?.()
    timers.set(id, timer)
  }

  function handle(session, event) {
    if (!config.autoOrganize) return
    if (event?.type === 'turn/end') {
      if (event?.data?.reason?.kind === 'error') {
        recordError('organizer', 'turn ended with an error', { sessionId: session?.id || null })
      }
      schedule(session?.id)
      return
    }
    push(session, event)
  }

  async function runModel(model, transcript) {
    const kit = host || await import('@deepseek-ai/dsh-llm')
    const createUserMessage = kit.createUserMessage
    if (typeof ctx?.llm?.stream !== 'function' || typeof createUserMessage !== 'function') throw new Error('model stream is unavailable')
    const signal = AbortSignal.timeout?.(60_000)
    const stream = ctx.llm.stream({
      provider: model.provider,
      model: model.model,
      system: systemPrompt(),
      messages: [createUserMessage({ content: [{ type: 'text', text: transcript }], source: { kind: 'plugin:dsh-memory-metabolism' } })],
      purpose: 'memory-organizer',
      signal,
    })
    let output = ''
    for await (const chunk of stream) {
      if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') output += chunk.text
      if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') throw new Error(chunk.reason?.failure?.message || 'model call failed')
    }
    return output
  }

  async function settle(sid, snapshot) {
    const id = sid || '__nosession__'
    if (running.has(id)) return null
    const bucket = snapshot || buffers.get(id)
    if (!bucket || bucket.items.length === 0) return null
    if (!snapshot) buffers.delete(id)
    running.add(id)
    const started = Date.now()
    const project = sessionProject(service, bucket.session)
    const transcriptText = bucket.items.map((item) => (item.role === 'user' ? '用户：' : item.role === 'tool' ? '工具：' : '助手：') + item.text).join('\n\n')
    if (transcriptText.trim().length < (Number(config.autoOrganizeMinChars) || 40)) {
      recordState({ time: new Date().toISOString(), sessionId: id, project, status: 'skipped', reason: 'too short', durationMs: Date.now() - started })
      running.delete(id)
      return null
    }
    try {
      if (typeof service.isPlanMode === 'function' && service.isPlanMode(id)) {
        recordState({ time: new Date().toISOString(), sessionId: id, project, status: 'skipped', reason: 'plan mode', durationMs: Date.now() - started })
        return null
      }
      if (store.appendDailyLog && project) {
        try { store.appendDailyLog(project, transcriptText) } catch (error) { recordError('organizer', 'daily log write failed: ' + error.message, { sessionId: id, project }) }
      }
      const model = await resolveChatModel(ctx, { ...config, assistantModel: config.autoOrganizeModel || config.assistantModel }, service)
      if (!model) {
        recordState({ time: new Date().toISOString(), sessionId: id, project, status: 'skipped', reason: 'no model', durationMs: Date.now() - started })
        running.delete(id)
        return null
      }
      const userText = bucket.items.filter((item) => item.role === 'user').map((item) => item.text).join('\n')
      const explicit = /(记住|记下|保存为记忆|remember\s+(this|that))/i.test(userText)
      const raw = await runModel(model, clip(transcriptText, Number(config.autoOrganizeMaxChars) || 12000))
      const proposals = parseProposals(raw).slice(0, PROPOSAL_MAX).map(normalizeProposal).filter(Boolean)
      let written = 0
      let candidates = 0
      let skipped = 0
      for (const proposal of proposals) {
        const result = await service.write({
          content: proposal.content,
          scope: proposal.scope,
          section: proposal.section,
          type: proposal.type,
          importance: proposal.importance,
          project: proposal.scope === 'project' ? project : undefined,
          source: 'model',
          explicit,
          forceCandidate: !explicit,
          sessionId: id,
        })
        if (!result.ok) skipped++
        else if (result.created === false) skipped++
        else if (result.entry?.status === 'candidate') candidates++
        else written++
      }
      const state = {
        time: new Date().toISOString(),
        sessionId: id,
        project,
        status: 'ok',
        model: model.provider + '/' + model.model,
        durationMs: Date.now() - started,
        proposals: proposals.length,
        written,
        candidates,
        skipped,
        reason: proposals.length === 0 ? 'no durable memory' : null,
      }
      recordState(state)
      return state
    } catch (error) {
      const state = { time: new Date().toISOString(), sessionId: id, project, status: 'error', error: String(error?.message || error), durationMs: Date.now() - started }
      recordState(state)
      recordError('organizer', state.error, { sessionId: id, project })
      return state
    } finally {
      running.delete(id)
    }
  }

  function register() {
    if (!lastState || !lastState.time) recordState({ time: new Date().toISOString(), status: 'idle', reason: 'registered' })
    if (typeof ctx?.on !== 'function') return () => {}
    const listener = (session, event) => {
      try { handle(session, event) } catch (error) { recordError('organizer', error?.message || String(error), { sessionId: session?.id || null }) }
    }
    ctx.on('session/event', listener)
    return () => {
      for (const timer of timers.values()) clearTimeout(timer)
      timers.clear()
    }
  }

  async function flush(sid) {
    const id = sid || '__nosession__'
    const timer = timers.get(id)
    if (timer) clearTimeout(timer)
    timers.delete(id)
    return settle(id)
  }

  function status() {
    return lastState || {}
  }

  return { register, handle, flush, status, settle }
}
