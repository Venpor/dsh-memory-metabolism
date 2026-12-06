import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createUserMessage } from '@deepseek-ai/dsh-llm'
import { budgetClip, stripDeletedLines, toHomeShort } from './shared/text.js'
import { serializeMemory } from './shared/markdown.js'

const PROJECTION_SOURCE = Object.freeze({
  kind: 'plugin:dsh-memory-metabolism',
  form: 'instructions',
})

const RULES = [
  '你有一套持久化、人类可直接编辑的 Markdown 记忆。全局记忆在 ~/.dsh/memory-metabolism；项目记忆在项目根 .deepseek-harness/MEMORY.md。',
  '',
  '[记忆层级]',
  '- 全局记忆：跨项目偏好、硬约束、长期事实。',
  '- 项目记忆：跟着项目目录走，项目根 .deepseek-harness/MEMORY.md；key 只是元数据，不是中央桶。',
  '- reference：长文档与手册，不参与写入门和遗忘；默认检索会带出片段，正文用 reference_read 读。',
  '- 工作记忆：会话级草稿，不长期保存。',
  '',
  '[工具]',
  '- memory_write：写入一条长期记忆。scope=global/project/reference；项目记忆可传 project。',
  '- memory_read / memory_search：按作用域读取或检索。',
  '- memory_feedback：useful / not_useful / wrong，用来校准召回。',
  '- memory_status：查看当前项目、预算、计数与配置。',
  '- memory_update / memory_archive：修改或归档，不做物理删除。',
  '- memory_consolidate：找近似重复，只出报告，不自动改。',
  '- reference_read：按名字读取 reference 文档。',
  '',
  '[写入规则]',
  '- 只在“下一个会话不做就会做错 / 返工 / 重踩坑”时写；过程流水、一次性状态不写。',
  '- 一次一条，结论先行；路径只写可复用的入口，不写行号。',
  '- 用户明确说“记住”时，直接写，不要只回复“好的”。',
  '- 人格与协作约定由用户维护；助手不要用记忆工具改写，改动前先征得用户同意。',
  '- 计划模式不要写记忆。',
].join('\n')

function readText(file) {
  try {
    return readFileSync(file, 'utf8')
  } catch {
    return ''
  }
}

function projectionIdentity(message) {
  const text = message?.content?.[0]?.text ?? ''
  const index = text.indexOf('\n')
  return index === -1 ? text : text.slice(0, index)
}

function isOwnProjection(message) {
  const source = message?.source
  if (!source || source.form !== 'instructions') return false
  return source.kind === 'plugin:dsh-memory-metabolism'
}

function sameProjectionIdentity(left, right) {
  return isOwnProjection(left) && isOwnProjection(right) && projectionIdentity(left) === projectionIdentity(right)
}

function alreadyOnSurface(session, desired) {
  const nodes = session?.surface?.nodes
  if (!Array.isArray(nodes)) return false
  for (const seq of nodes) {
    const event = typeof session.eventAt === 'function' ? session.eventAt(seq) : undefined
    if (event?.type === 'user/message' && sameProjectionIdentity(event.data, desired)) return true
  }
  return false
}

function projection(text, heading) {
  if (!String(text ?? '').trim()) return null
  return createUserMessage({
    content: [{ type: 'text', text: heading + '\n' + text }],
    source: PROJECTION_SOURCE,
  })
}

function renderActive(service, store, scope, key) {
  const entries = service.read({ scope, project: scope === 'project' ? key : undefined, status: 'active', limit: 500 })
  const sections = []
  for (const entry of entries) {
    let section = sections.find((item) => item.title === (entry.section || '记忆'))
    if (!section) {
      section = { title: entry.section || '记忆', entries: [] }
      sections.push(section)
    }
    section.entries.push({ id: entry.id, text: entry.text })
  }
  return { text: stripDeletedLines(serializeMemory(sections)), ids: entries.map((entry) => entry.id), file: store.fileFor(scope, scope === 'project' ? key : null) }
}

export function buildProjections({ service, store, config, session }) {
  const cwd = session?.header?.cwd
  const projectKey = service.projectKey(cwd)
  const out = []
  const ids = []

  const persona = readText(join(store.dirs.root, 'persona.md'))
  if (persona) {
    const message = projection(budgetClip(persona, Math.min(config.maxInjectionChars, 4000)), '# 人格（用户维护）')
    if (message) out.push(message)
  }

  const conventions = readText(join(store.dirs.root, 'conventions.md'))
  if (conventions) {
    const message = projection(budgetClip(conventions, Math.min(config.maxInjectionChars, 3000)), '# 协作约定（用户维护，助手不自动改写）')
    if (message) out.push(message)
  }

  const global = renderActive(service, store, 'global', null)
  if (global.text.trim() !== '') {
    const message = projection(budgetClip(global.text, config.maxInjectionChars), '# 用户级记忆 (' + toHomeShort(global.file) + ')')
    if (message) {
      out.push(message)
      ids.push(...global.ids)
    }
  }

  const project = renderActive(service, store, 'project', projectKey)
  if (project.text.trim() !== '') {
    const message = projection(budgetClip(project.text, config.maxInjectionChars), '# 项目记忆 (' + projectKey + ' @ ' + toHomeShort(project.file) + ')')
    if (message) {
      out.push(message)
      ids.push(...project.ids)
    }
  }

  const projects = store.listProjectKeys()
  const references = store.listReferenceNames()
  if (projects.length > 0 || references.length > 0) {
    const lines = ['# 记忆索引']
    if (projects.length > 0) lines.push('项目：' + projects.join(', '))
    if (references.length > 0) lines.push('参考文档（正文用 reference_read 按需读取）：' + references.join(', '))
    lines.push('当前项目：' + projectKey)
    lines.push('默认检索当前项目、全局和参考文档；需要其他项目时用 memory_search({scope:"all"})。')
    const message = projection(lines.join('\n'), '# 记忆索引')
    if (message) out.push(message)
  }

  const chars = out.reduce((sum, message) => sum + String(message?.content?.[0]?.text ?? '').length, 0)
  return { messages: out, ids, projectKey, chars }
}

export function registerContext({ ctx, service, store, config }) {
  ctx.systemPrompt.section({
    name: 'memory-metabolism',
    order: 55,
    text: () => RULES,
  })

  ctx.on('agent/pre-step', async ({ agent, messages, step, signal }, next) => {
    const decision = await next()
    try {
      signal?.throwIfAborted?.()
      if (decision.kind !== 'enter') return decision
      const session = agent?.session
      try {
        service.setLastSession(session?.id)
        const header = typeof session?.requestHeader === 'function' ? session.requestHeader() : undefined
        const conf = header?.config
        if (conf?.provider && conf?.model) service.setLastModel(conf.provider, conf.model)
      } catch { /* routing metadata is optional */ }
      const built = buildProjections({ service, store, config, session })
      if (built.messages.length === 0) return decision
      const pending = built.messages.filter((message) =>
        !messages.some((item) => sameProjectionIdentity(item, message))
        && !decision.messages.some((item) => sameProjectionIdentity(item, message))
        && !alreadyOnSurface(session, message))
      if (pending.length === 0) return decision
      const lastClaimedIndex = decision.messages.findLastIndex((item) => messages.includes(item))
      const entered = typeof decision.messages.toSpliced === 'function'
        ? decision.messages.toSpliced(lastClaimedIndex + 1, 0, ...pending)
        : [...decision.messages.slice(0, lastClaimedIndex + 1), ...pending, ...decision.messages.slice(lastClaimedIndex + 1)]
      try {
        service.recordInjected(built.ids, session?.id, built.projectKey, built.chars)
      } catch {
        // Trace is diagnostic only; never fail the step for it.
      }
      return { ...decision, messages: entered }
    } catch {
      return decision
    }
  })
}

export { RULES }