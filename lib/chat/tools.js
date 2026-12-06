import { applyMemoryOperations } from './ops.js'

const TRUNCATE = 2000

function clip(value, length = TRUNCATE) {
  const text = String(value ?? '')
  return text.length > length ? text.slice(0, length) + '…' : text
}

function entryLine(entry) {
  return {
    id: entry.id,
    scope: entry.scope,
    project: entry.scope === 'project' ? entry.key : undefined,
    section: entry.section,
    text: clip(entry.text),
    status: entry.status,
    importance: entry.importance,
    score: entry.score,
  }
}

export const CHAT_TOOLS = [
  {
    name: 'memory_search',
    description: '搜索当前项目、全局与参考文档片段，返回最相关的结果；需要跨项目时传 scope=all。先搜索再决定是否修改；不要凭印象编造。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        query: { type: 'string', description: '要查的内容，中英文均可。' },
        limit: { type: 'number', description: '返回条数，1-8，默认 8。' },
        scope: { type: 'string', description: 'current（默认：当前项目+全局+参考片段）、reference 或 all（跨项目）' },
      },
      required: ['query'],
    },
  },
  {
    name: 'memory_read',
    description: '按作用域/项目/章节/状态读取记忆条目。参考文档用 reference_read 读全文。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        scope: { type: 'string', description: 'all | global | project | reference，默认 all。' },
        project: { type: 'string', description: '项目 key；只看某个项目时传。' },
        section: { type: 'string', description: '章节名。' },
        status: { type: 'string', description: 'active | candidate | fading | archived | disputed。' },
        limit: { type: 'number', description: '返回条数，1-20，默认 20。' },
      },
    },
  },
  {
    name: 'reference_read',
    description: '按名字读取 reference/ 下的长文档全文；先用 memory_search 或记忆索引确认名字。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        name: { type: 'string', description: '参考文档名，不含 .md。' },
      },
      required: ['name'],
    },
  },
  {
    name: 'memory_status',
    description: '读取当前项目、记忆计数、项目列表和预算。用于确认作用域和规模。',
    parameters: { type: 'object', additionalProperties: false, properties: {} },
  },
  {
    name: 'memory_consolidate',
    description: '扫描近似重复记忆，只返回报告，不修改任何条目。整理前先调用它。',
    parameters: { type: 'object', additionalProperties: false, properties: {} },
  },
  {
    name: 'memory_apply',
    description:
      '批量修改记忆。支持 add / update / archive / merge；一次最多 30 项。' +
      'add: scope 取 global 或 project；project 默认当前线程项目；section 为空时用默认章节；content 要短、原子、结论先行。' +
      'update: 用 memory_read/search 得到的 id；archive: 用 id；merge: ids 至少两个，第一个保留并更新，其余归档。' +
      '写入前先确认没有重复；归档/合并前先向用户说明。',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        ops: {
          type: 'array',
          description: '操作数组，最多 30 项。',
          items: {
            type: 'object',
            additionalProperties: false,
            properties: {
              op: { type: 'string', description: 'add | update | archive | merge' },
              scope: { type: 'string', description: 'add 用：global | project。' },
              project: { type: 'string', description: 'add 用：项目 key。' },
              section: { type: 'string', description: 'add/update/merge 用：章节。' },
              content: { type: 'string', description: 'add/merge 用：条目文本。' },
              text: { type: 'string', description: 'update 用：新条目文本。' },
              type: { type: 'string', description: 'add 用：fact | preference | decision | pitfall | convention。' },
              importance: { type: 'number', description: 'add 用：0-1。' },
              id: { type: 'string', description: 'update/archive 用：记忆 id。' },
              ids: { type: 'array', description: 'merge 用：至少两个 id。', items: { type: 'string' } },
              reason: { type: 'string', description: 'archive 用：原因。' },
            },
            required: ['op'],
          },
        },
      },
      required: ['ops'],
    },
  },
]

export async function executeChatTool({ name, args, service, project }) {
  try {
    if (name === 'memory_search') {
      const query = String(args?.query ?? '').trim()
      if (!query) return { ok: false, error: 'query is required' }
      const rows = service.search({ query, limit: Math.min(8, Math.max(1, Number(args?.limit) || 8)), project, scope: args?.scope })
      const entries = rows.map(entryLine)
      return { ok: true, summary: '搜索 ' + entries.length + ' 条', content: { ok: true, entries } }
    }
    if (name === 'memory_read') {
      const rows = service.read({
        scope: args?.scope,
        project: args?.project,
        section: args?.section,
        status: args?.status,
        limit: Math.min(20, Math.max(1, Number(args?.limit) || 20)),
      })
      const entries = rows.map(entryLine)
      return { ok: true, summary: '读取 ' + entries.length + ' 条', content: { ok: true, entries } }
    }
    if (name === 'reference_read') {
      const ref = String(args?.name ?? '').trim()
      if (!ref) return { ok: false, error: 'name is required' }
      const result = service.reference(ref)
      if (!result.ok) return result
      return { ok: true, summary: '读取参考 ' + result.name, content: { ok: true, name: result.name, content: clip(result.content, 6000) } }
    }
    if (name === 'memory_status') {
      const status = service.status()
      return {
        ok: true,
        summary: status.counts.total + ' 条记忆',
        content: {
          ok: true,
          currentProject: status.lastProject,
          counts: status.counts,
          scopes: status.scopes,
          projects: status.projects,
          budget: status.budget,
        },
      }
    }
    if (name === 'memory_consolidate') {
      const report = service.consolidate()
      return {
        ok: true,
        summary: (report.duplicateGroups?.length || 0) + ' 组重复',
        content: {
          ok: true,
          duplicateGroups: (report.duplicateGroups || []).slice(0, 10),
          duplicateEntries: report.duplicateEntries || 0,
        },
      }
    }
    if (name === 'memory_apply') {
      const operations = Array.isArray(args?.ops) ? args.ops : []
      if (operations.length === 0) return { ok: false, error: 'ops is empty' }
      const result = await applyMemoryOperations({ service, operations, defaultProject: project })
      const ok = result.results.filter((item) => item.ok).length
      return {
        ok: true,
        summary: '应用 ' + ok + '/' + result.results.length + ' 项',
        content: { ok: true, results: result.results },
      }
    }
    return { ok: false, unknown: true, error: 'unknown tool: ' + name + '; only memory_search/read/status/consolidate/apply are available' }
  } catch (error) {
    return { ok: false, error: error?.message || String(error) }
  }
}
