import { CHAT_TOOLS, executeChatTool } from './tools.js'
import { resolveChatModel } from './model.js'

const MAX_DOCUMENT_CHARS = 60_000
const MAX_ROUNDS_FALLBACK = 6

function clip(value, length) {
  const text = String(value ?? '')
  return text.length > length ? text.slice(0, length) + '\n\n[truncated]' : text
}

function systemPrompt(service, project) {
  const status = service.status()
  const counts = status.counts || {}
  const projects = (status.projects || []).slice(0, 20).join(', ') || 'none'
  return [
    '你是“记忆代谢”插件内的记忆助手。',
    '你只能调用本插件提供的记忆工具：memory_search、memory_read、memory_status、memory_consolidate、memory_apply、reference_read。',
    '你不能执行命令、读取文件、访问网络、操作用户桌面、访问主聊天或其他插件；这些能力不存在于本环境。',
    '记忆工具只操作本插件自己的 Markdown 记忆。不要声称使用了其他工具。',
    '',
    '写入规则：',
    '- 只写长期有效、下次不做会错/会返工的事实、偏好、决策、踩坑或约定。',
    '- 一条一个事实，结论先行；不写对话流水、不写一次性状态、不写密钥/密码。',
    '- 用户说“记住”时直接调用 memory_apply；用户发文档时提炼 durable 条目，不要整篇复制。',
    '- 修改/归档/合并前先用 memory_search/read 确认 id；合并时第一个 id 保留，其余归档。',
    '- 归档或批量合并前，先用一两句话说明将要做什么。',
    '',
    '当前项目：' + (project || status.lastProject || 'unknown'),
    '项目列表：' + projects,
    '记忆计数：total=' + (counts.total || 0) + ', active=' + (counts.active || 0) + ', candidate=' + (counts.candidate || 0) + ', fading=' + (counts.fading || 0) + ', archived=' + (counts.archived || 0),
    '用用户的语言简短回复；工具调用过程用户能看见。',
  ].join('\n')
}

function historyText(message) {
  const text = String(message?.text ?? '').trim()
  if (!text) return ''
  if (message.role === 'user') return '用户：' + text
  return '助手：' + text
}

function buildHistory(thread, model, createUserMessage, createAssistantMessage, currentText, historyChars) {
  const all = Array.isArray(thread.messages) ? thread.messages : []
  const prior = all.slice(0, -1)
  const messages = []
  let used = 0
  const budget = Math.max(4_000, Number(historyChars) || 24_000)
  for (let index = prior.length - 1; index >= 0; index--) {
    const item = prior[index]
    if (!item || (item.role !== 'user' && item.role !== 'assistant')) continue
    const text = historyText(item)
    if (!text) continue
    if (used + text.length > budget && messages.length > 0) break
    used += text.length
    messages.unshift({ message: item, text })
  }
  const out = []
  for (const item of messages) {
    if (item.message.role === 'user') {
      out.push(createUserMessage({
        content: [{ type: 'text', text: item.text }],
        source: { kind: 'plugin:dsh-memory-metabolism' },
      }))
    } else {
      out.push(createAssistantMessage({
        content: [{ type: 'text', text: item.text }],
        source: { provider: model.provider, model: model.model },
      }))
    }
  }
  out.push(createUserMessage({
    content: [{ type: 'text', text: currentText }],
    source: { kind: 'plugin:dsh-memory-metabolism' },
  }))
  return out
}

export async function runChatTurn({ ctx, service, config, chatStore, thread, text, document, documentName, onEvent, signal, host }) {
  const messageText = String(text ?? '').trim()
  const documentText = String(document ?? '')
  if (!messageText && !documentText) return { ok: false, error: 'message is empty' }
  const documentLimit = Math.min(MAX_DOCUMENT_CHARS, Number(config.assistantMaxInputChars) || MAX_DOCUMENT_CHARS)
  if (documentText.length > documentLimit) {
    return { ok: false, error: 'document is too large (limit ' + documentLimit + ' characters)' }
  }

  const model = await resolveChatModel(ctx, config, service)
  if (!model) return { ok: false, error: 'no model available; configure assistantModel in chat settings' }

  const project = thread.project || service.status().lastProject || service.projectKey(undefined)
  const userMessage = {
    role: 'user',
    text: messageText || '（发送了一个文档）',
    attachment: documentText ? { name: documentName || 'document', chars: documentText.length } : undefined,
  }
  const appended = await chatStore.append(thread.id, userMessage)
  if (!appended.ok) return { ok: false, error: appended.error }
  thread = appended.thread
  onEvent?.({ type: 'thread', thread: { id: thread.id, title: thread.title, project: thread.project, updatedAt: thread.updatedAt } })
  onEvent?.({ type: 'user', message: appended.message })

  const currentText = messageText + (documentText
    ? '\n\n[attached document: ' + (documentName || 'document') + ']\n' + clip(documentText, MAX_DOCUMENT_CHARS)
    : '')

  const kit = host || await import('@deepseek-ai/dsh-llm')
  const { BlockAssembler, createUserMessage, createAssistantMessage, createToolResultMessage } = kit
  const messages = buildHistory(thread, model, createUserMessage, createAssistantMessage, currentText, config.chatHistoryChars)
  const system = systemPrompt(service, project)
  const maxRounds = Math.min(12, Math.max(1, Number(config.chatMaxRounds) || MAX_ROUNDS_FALLBACK))
  let assistantText = ''
  const tools = []
  const timeout = AbortSignal.timeout?.(180_000)
  const combinedSignal = timeout && AbortSignal.any ? AbortSignal.any([signal, timeout].filter(Boolean)) : signal

  const fail = async (error) => {
    const message = {
      role: 'assistant',
      text: assistantText,
      error: error || 'chat failed',
      model: model.provider + '/' + model.model,
      tools,
    }
    const saved = await chatStore.append(thread.id, message)
    if (saved.ok) {
      onEvent?.({ type: 'assistant-done', message: saved.message })
      onEvent?.({ type: 'thread', thread: { id: saved.thread.id, title: saved.thread.title, project: saved.thread.project, updatedAt: saved.thread.updatedAt } })
    }
    onEvent?.({ type: 'error', message: error || 'chat failed' })
    return { ok: false, error }
  }

  try {
    onEvent?.({ type: 'assistant-start' })
    for (let round = 0; round < maxRounds; round++) {
      const assembler = new BlockAssembler()
      const stream = ctx.llm.stream({
        provider: model.provider,
        model: model.model,
        system,
        messages,
        tools: CHAT_TOOLS,
        sessionId: service.lastSession() || undefined,
        purpose: 'memory-chat',
        signal: combinedSignal,
      })
      for await (const chunk of stream) {
        assembler.push(chunk)
        if (chunk?.type === 'text-delta' && typeof chunk.text === 'string') {
          onEvent?.({ type: 'delta', text: chunk.text })
        } else if (chunk?.type === 'finish' && chunk.reason?.kind === 'error') {
          throw new Error(chunk.reason?.failure?.message || 'model call failed')
        }
      }
      const finish = assembler.finish
      if (finish?.kind === 'aborted') throw new Error('aborted')
      if (finish?.kind === 'error') throw new Error(finish.failure?.message || 'model call failed')
      const blocks = assembler.blocks()
      const roundText = blocks.filter((block) => block.type === 'text').map((block) => block.text || '').join('')
      assistantText += roundText
      if (finish?.kind === 'tool-calls') {
        messages.push(assembler.message({ kind: 'model', provider: model.provider, model: model.model }))
        const calls = blocks.filter((block) => block.type === 'tool-call')
        if (calls.length === 0) break
        for (const call of calls) {
          let args = {}
          try { args = call.arguments ? JSON.parse(call.arguments) : {} } catch { args = {} }
          onEvent?.({ type: 'tool-start', name: call.name })
          const result = await executeChatTool({ name: call.name, args, service, project })
          tools.push({ name: call.name, ok: result.ok, summary: result.summary || result.error || '' })
          onEvent?.({ type: 'tool-end', name: call.name, ok: result.ok, summary: result.summary || result.error || '' })
          messages.push(createToolResultMessage({
            callId: call.id,
            content: [{ type: 'text', text: JSON.stringify(result.content ?? result) }],
            isError: !result.ok,
          }))
        }
        continue
      }
      break
    }
    if (!assistantText.trim()) assistantText = tools.length ? '已处理。' : '（没有返回文本）'
    const message = {
      role: 'assistant',
      text: assistantText,
      model: model.provider + '/' + model.model,
      tools,
    }
    const saved = await chatStore.append(thread.id, message)
    if (!saved.ok) return { ok: false, error: saved.error }
    onEvent?.({ type: 'assistant-done', message: saved.message })
    onEvent?.({ type: 'thread', thread: { id: saved.thread.id, title: saved.thread.title, project: saved.thread.project, updatedAt: saved.thread.updatedAt } })
    return { ok: true, message: saved.message, thread: saved.thread }
  } catch (error) {
    const aborted = error?.name === 'AbortError' || /abort/i.test(String(error?.message || ''))
    return await fail(aborted ? '已停止生成。' : (error?.message || String(error)))
  }
}
