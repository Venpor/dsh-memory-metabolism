import { defineTool } from '@deepseek-ai/dsh-tools'

function sessionCwd(exec) {
  return exec?.agent?.session?.header?.cwd
}

function sessionId(exec) {
  return exec?.agent?.session?.id
}

function textResult(value, fallback = 'Done.') {
  return [{ type: 'text', text: value?.message ?? fallback }]
}

function baseOutput(extra = {}) {
  return {
    schema: {
      type: 'object',
      additionalProperties: true,
      properties: {
        ok: { type: 'boolean', required: true },
        message: { type: 'string' },
        ...extra,
      },
    },
    render: (_args, value) => textResult(value),
  }
}

export function registerTools({ ctx, service }) {
  ctx.tools.register(defineTool({
    name: 'memory_write',
    description:
      'Write one durable memory entry. Use scope=global for cross-project preferences and hard constraints, ' +
      'scope=project for decisions and pitfalls of the current project, scope=reference for long documents. ' +
      'Write only when the next session would otherwise go wrong or repeat work; do not log process.',
    parameters: {
      content: { type: 'string', required: true, description: 'One concise memory entry. Conclusion first.' },
      scope: { type: 'string', description: 'global | project | reference | working. Default project.' },
      section: { type: 'string', description: 'Section heading. Default depends on scope.' },
      project: { type: 'string', description: 'Project key. Defaults to the current session project.' },
      name: { type: 'string', description: 'Reference document name when scope=reference; defaults to "reference".' },
      type: { type: 'string', description: 'fact | preference | decision | pitfall | convention | reference.' },
      importance: { type: 'number', description: '0..1; used by retrieval and fading.' },
    },
    output: baseOutput({ entry: { type: 'object', additionalProperties: true } }),
    async execute(args, exec) {
      const result = await service.write({
        content: args.content,
        scope: args.scope,
        section: args.section,
        project: args.project,
        name: args.name,
        type: args.type,
        importance: args.importance,
        cwd: sessionCwd(exec),
        sessionId: sessionId(exec),
        source: 'user',
        explicit: true,
      })
      if (!result.ok) return { ok: false, message: result.error }
      return {
        ok: true,
        message: result.created
          ? 'Saved ' + result.entry.id + ' under ' + result.entry.section + ' (' + result.entry.scope + ').'
          : result.promoted
            ? 'Consolidated ' + result.entry.id + ' and promoted it to active.'
            : result.merged
              ? 'Merged into ' + result.entry.id + '.'
              : 'Already present as ' + result.entry.id + '.',
        entry: result.entry,
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_read',
    description: 'Read memory entries by scope and optional section. Reference documents are not entries; use reference_read for their text.',
    parameters: {
      scope: { type: 'string', description: 'all | global | project | reference. Default all.' },
      project: { type: 'string', description: 'Project key. Defaults to the current session project.' },
      section: { type: 'string', description: 'Optional section filter.' },
      status: { type: 'string', description: 'active | candidate | fading | archived | disputed.' },
      limit: { type: 'number', description: 'Max entries, default 100.' },
    },
    output: baseOutput({ entries: { type: 'array', items: { type: 'object', additionalProperties: true } } }),
    async execute(args, exec) {
      const scope = args.scope ?? 'all'
      const project = args.project ?? (scope === 'project' ? service.projectKey(sessionCwd(exec)) : undefined)
      const entries = service.read({ scope, project, section: args.section, status: args.status, limit: args.limit ?? 100 })
      return {
        ok: true,
        message: entries.length === 0 ? 'No memory entries.' : entries.length + ' entr' + (entries.length === 1 ? 'y' : 'ies') + '.',
        entries,
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_search',
    description: 'Search memory across scopes using BM25 + retention + trust. Returns ranked entries with scores.',
    parameters: {
      query: { type: 'string', required: true, description: 'What you are trying to remember.' },
      limit: { type: 'number', description: 'Max results, default 8.' },
      scope: { type: 'string', description: 'all | global | project | reference. Default: current project + global + reference documents.' },
    },
    output: baseOutput({ entries: { type: 'array', items: { type: 'object', additionalProperties: true } } }),
    async execute(args, exec) {
      const entries = service.search({ query: args.query, limit: args.limit, scope: args.scope, project: service.projectKey(sessionCwd(exec)) })
      return {
        ok: true,
        message: entries.length === 0 ? 'No matching memory.' : entries.length + ' match(es).',
        entries,
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_feedback',
    description: 'Record whether an injected memory was useful, not useful, or wrong. This calibrates trust and retention.',
    parameters: {
      id: { type: 'string', required: true, description: 'Memory id.' },
      signal: { type: 'string', required: true, description: 'useful | not_useful | wrong.' },
    },
    output: baseOutput({ entry: { type: 'object', additionalProperties: true } }),
    async execute(args) {
      const result = service.feedback({ id: args.id, signal: args.signal })
      if (!result.ok) return { ok: false, message: result.error }
      return { ok: true, message: 'Feedback recorded for ' + args.id + '.', entry: result.entry }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_status',
    description: 'Show memory counts, current project, budgets and configuration. Does not modify anything.',
    parameters: {},
    output: baseOutput({ status: { type: 'object', additionalProperties: true } }),
    async execute(_args, exec) {
      const status = service.status()
      const project = service.projectKey(sessionCwd(exec))
      return {
        ok: true,
        message: 'Current project: ' + project + '; ' + status.counts.total + ' entries, ' + status.counts.candidate + ' candidate, ' + status.counts.fading + ' fading.',
        status: { ...status, currentProject: project },
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_update',
    description: 'Edit an existing memory entry in place. Keeps its id; records a backup before writing.',
    parameters: {
      id: { type: 'string', required: true },
      text: { type: 'string', required: true },
      section: { type: 'string', description: 'Move to another section.' },
    },
    output: baseOutput({ entry: { type: 'object', additionalProperties: true } }),
    async execute(args, exec) {
      const result = await service.update({ id: args.id, text: args.text, section: args.section, sessionId: sessionId(exec) })
      if (!result.ok) return { ok: false, message: result.error }
      return { ok: true, message: 'Updated ' + args.id + '.', entry: result.entry }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_archive',
    description: 'Archive a memory entry. It is moved to archive/ and removed from injection; nothing is physically deleted.',
    parameters: { id: { type: 'string', required: true } },
    output: baseOutput(),
    async execute(args, exec) {
      const result = await service.archive({ id: args.id, sessionId: sessionId(exec) })
      if (!result.ok) return { ok: false, message: result.error }
      return { ok: true, message: 'Archived ' + args.id + '.' }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_consolidate',
    description: 'Find near-duplicate memory entries and propose groups. This is a report only; it does not edit anything.',
    parameters: {},
    output: baseOutput({ report: { type: 'object', additionalProperties: true } }),
    async execute() {
      const report = service.consolidate()
      return {
        ok: true,
        message: report.duplicateGroups.length === 0 ? 'No near-duplicates.' : report.duplicateGroups.length + ' duplicate group(s); review before merging.',
        report,
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'memory_import',
    description: 'Import legacy ~/.deepseek-harness/MEMORY.md and workspace .deepseek-harness/.workbuddy/.codebuddy memory files. Dry run by default.',
    parameters: {
      dryRun: { type: 'boolean', description: 'Default true. Set false to write.' },
      cwd: { type: 'string', description: 'Workspace directory to import from.' },
    },
    output: baseOutput({ report: { type: 'object', additionalProperties: true } }),
    async execute(args, exec) {
      const report = await service.importLegacy({ dryRun: args.dryRun !== false, cwd: args.cwd || sessionCwd(exec) })
      return {
        ok: true,
        message: report.dryRun
          ? 'Dry run: ' + report.imported + ' importable, ' + report.skippedDuplicates + ' duplicate(s).'
          : 'Imported ' + report.imported + ' entr' + (report.imported === 1 ? 'y' : 'ies') + '.',
        report,
      }
    },
  }))

  ctx.tools.register(defineTool({
    name: 'reference_read',
    description: 'Read a reference document by name from the memory data directory.',
    parameters: { name: { type: 'string', required: true } },
    output: baseOutput({ content: { type: 'string' } }),
    async execute(args) {
      const result = service.reference(args.name)
      if (!result.ok) return { ok: false, message: result.error }
      return { ok: true, message: 'Reference: ' + result.name, content: result.content }
    },
  }))
}