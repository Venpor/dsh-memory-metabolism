window.__ModuleLoader__.load({
  id: 'dsh-memory-metabolism',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useState } = React
    const NS = 'dsh-memory-metabolism'

    const DICT = {
      zh: {
        nav: '记忆代谢', title: '记忆代谢',
        subtitle: '本地 Markdown 记忆：写入、遗忘、召回、巩固都在这里。默认只读，点编辑才改。',
        refresh: '刷新', loading: '读取中…',
        total: '总条目', active: '活跃', candidate: '候选', fading: '淡忘', budget: '注入预算',
        project: '当前项目', lastProject: '最近项目', projectKey: '项目 key', dataDir: '数据目录',
        tabMemory: '记忆', tabCandidates: '候选', tabSession: '本次会话', tabOrganizer: '整理', tabSettings: '设置',
        organizerTitle: '让助手整理记忆',
        organizerHint: '发一段指令或文档给助手。它只提议新增、修改、归档或合并，不会自动改；你确认后才落盘。',
        organizerWarning: '助手会把文档和记忆索引发送给当前配置的 DSH 模型。不要把密钥或密码贴进来。',
        organizerPlaceholder: '例如：把这份会议记录整理成项目约定；或：合并这两条重复记忆。',
        organizerSend: '发送给助手', organizerBusy: '思考中…', organizerAttach: '附文本文件',
        organizerDoc: '已附：{name}', organizerClearDoc: '移除', organizerApply: '应用更改',
        organizerDiscard: '丢弃', organizerApplied: '已应用 {ok}/{total} 项。',
        organizerNoOps: '这次没有需要修改的记忆。', organizerEmpty: '把文档或指令发给助手；它只提议，不会自动改。',
        organizerOps: '提议的更改', organizerUser: '你', organizerAssistant: '助手',
        organizerModel: '模型：{model}', organizerPickDoc: '选择文本文件（.md / .txt / .json / .csv）',
        organizerClearChat: '清空对话', assistantModel: '助手模型（provider/model，留空自动）',
        assistantMaxInputChars: '文档上限（字符）',
        all: '全部', archived: '已归档', disputed: '有争议',
        search: '搜索记忆…', add: '新增记忆', newTitle: '新增一条记忆',
        content: '内容', contentPlaceholder: '一条事实、决策或踩坑；结论先行。',
        scope: '层级', section: '章节', save: '保存', saving: '保存中…', cancel: '取消',
        saved: '已保存 {id}。', empty: '还没有记忆。新增一条，或从旧 MEMORY.md 导入。',
        detail: '详情', edit: '编辑', archive: '归档', archivedOne: '已归档 {id}。',
        useful: '有用', notUseful: '没用', wrong: '记错了', feedbackDone: '已记录反馈。',
        strength: '记忆强度', trust: '可信度', lastUsed: '最近使用', never: '从未',
        type: '类型', source: '来源', scopeLabel: '层级',
        candidateHint: '这些条目还没进入注入。批准后才会被召回；拒绝会归档。',
        approve: '批准', reject: '拒绝', noCandidates: '没有候选条目。',
        noTrace: '本次会话还没有注入记录。', traceTime: '时间', traceProject: '项目', traceCount: '条数', traceIds: '条目',
        settings: '阈值与预算', writeThreshold: '直接写入阈值', candidateThreshold: '候选阈值',
        maxInjectionChars: '注入预算（字符）', retrieveTopK: '每次召回条数',
        staleDays: '淡忘窗口（天）', archiveRetrievability: '归档阈值',
        saveSettings: '保存设置', settingsSaved: '设置已保存。',
        migration: '从旧记忆导入',
        migrationHint: '读取 ~/.deepseek-harness/MEMORY.md 与当前工作区的旧记忆目录。先 dry run 看报告。',
        dryRun: 'Dry run', runImport: '执行导入',
        consolidation: '重复检查', consolidationHint: '只报告近似重复，不会自动改。',
        runConsolidation: '检查重复',
        importReport: '来源 {sources} 个，可导入 {imported} 条，重复跳过 {skipped} 条。',
        duplicateReport: '发现 {groups} 组近似重复，涉及 {entries} 条。',
        workspacePath: '工作区路径', workspacePathPlaceholder: 'D:\\work\\project（留空则只导入全局记忆）',
        noDuplicates: '没有发现近似重复。', error: '出错：{error}',
        scopeAll: '全部', scopeGlobal: '全局', scopeProject: '项目', scopeReference: '参考',
        statusActive: '活跃', statusCandidate: '候选', statusFading: '淡忘', statusArchived: '已归档', statusDisputed: '有争议', statusExcluded: '已排除',
        typeFact: '事实', typePreference: '偏好', typeDecision: '决策', typePitfall: '踩坑', typeConvention: '约定', typeReference: '参考',
        useCount: '使用次数', metricTotalNote: '含归档', metricActiveNote: '可注入', metricCandidateNote: '待确认', metricFadingNote: '低强度',
        selectHint: '从左边选一条记忆看详情。',
      },
      en: {
        nav: 'Memory metabolism', title: 'Memory metabolism',
        subtitle: 'Local Markdown memory: write, forget, retrieve and consolidate. Read-only until you press Edit.',
        refresh: 'Refresh', loading: 'Reading…',
        total: 'Entries', active: 'Active', candidate: 'Candidates', fading: 'Fading', budget: 'Injection budget',
        project: 'Project', lastProject: 'Last project', projectKey: 'Project key', dataDir: 'Data directory',
        tabMemory: 'Memory', tabCandidates: 'Candidates', tabSession: 'This session', tabOrganizer: 'Organize', tabSettings: 'Settings',
        organizerTitle: 'Ask the organizer',
        organizerHint: 'Send an instruction or a document. The organizer only proposes add, update, archive or merge; nothing changes until you confirm.',
        organizerWarning: 'The organizer sends the document and memory index to the configured DSH model. Do not paste credentials or passwords.',
        organizerPlaceholder: 'For example: turn this meeting note into project conventions; or merge these two duplicates.',
        organizerSend: 'Send to organizer', organizerBusy: 'Thinking…', organizerAttach: 'Attach text file',
        organizerDoc: 'Attached: {name}', organizerClearDoc: 'Remove', organizerApply: 'Apply changes',
        organizerDiscard: 'Discard', organizerApplied: 'Applied {ok}/{total}.',
        organizerNoOps: 'Nothing needs to change.', organizerEmpty: 'Send a document or instruction; the organizer only proposes, never applies on its own.',
        organizerOps: 'Proposed changes', organizerUser: 'You', organizerAssistant: 'Organizer',
        organizerModel: 'Model: {model}', organizerPickDoc: 'Choose a text file (.md / .txt / .json / .csv)',
        organizerClearChat: 'Clear chat', assistantModel: 'Organizer model (provider/model, empty = auto)',
        assistantMaxInputChars: 'Document limit (chars)',
        all: 'All', archived: 'Archived', disputed: 'Disputed',
        search: 'Search memory…', add: 'New memory', newTitle: 'New memory entry',
        content: 'Content', contentPlaceholder: 'One fact, decision or pitfall; conclusion first.',
        scope: 'Scope', section: 'Section', save: 'Save', saving: 'Saving…', cancel: 'Cancel',
        saved: 'Saved {id}.', empty: 'No memory yet. Add one, or import an old MEMORY.md.',
        detail: 'Detail', edit: 'Edit', archive: 'Archive', archivedOne: 'Archived {id}.',
        useful: 'Useful', notUseful: 'Not useful', wrong: 'Wrong', feedbackDone: 'Feedback recorded.',
        strength: 'Strength', trust: 'Trust', lastUsed: 'Last used', never: 'never',
        type: 'Type', source: 'Source', scopeLabel: 'Scope',
        candidateHint: 'These entries are not injected yet. Approve to make them retrievable; reject archives them.',
        approve: 'Approve', reject: 'Reject', noCandidates: 'No candidates.',
        noTrace: 'No injection trace for this session yet.', traceTime: 'Time', traceProject: 'Project', traceCount: 'Count', traceIds: 'Entries',
        settings: 'Thresholds and budget', writeThreshold: 'Write threshold', candidateThreshold: 'Candidate threshold',
        maxInjectionChars: 'Injection budget (chars)', retrieveTopK: 'Results per query',
        staleDays: 'Fading window (days)', archiveRetrievability: 'Archive threshold',
        saveSettings: 'Save settings', settingsSaved: 'Settings saved.',
        migration: 'Import legacy memory',
        migrationHint: 'Reads ~/.deepseek-harness/MEMORY.md and the workspace legacy memory dirs. Dry run first.',
        dryRun: 'Dry run', runImport: 'Run import',
        consolidation: 'Duplicate check', consolidationHint: 'Reports near-duplicates only; nothing is changed.',
        runConsolidation: 'Check duplicates',
        importReport: '{sources} source(s), {imported} importable, {skipped} duplicate(s) skipped.',
        duplicateReport: '{groups} near-duplicate group(s), {entries} entries.',
        workspacePath: 'Workspace path', workspacePathPlaceholder: 'D:\\work\\project (leave empty for global memory only)',
        noDuplicates: 'No near-duplicates found.', error: 'Error: {error}',
        scopeAll: 'All', scopeGlobal: 'Global', scopeProject: 'Project', scopeReference: 'Reference',
        statusActive: 'Active', statusCandidate: 'Candidate', statusFading: 'Fading', statusArchived: 'Archived', statusDisputed: 'Disputed', statusExcluded: 'Excluded',
        typeFact: 'Fact', typePreference: 'Preference', typeDecision: 'Decision', typePitfall: 'Pitfall', typeConvention: 'Convention', typeReference: 'Reference',
        useCount: 'Uses', metricTotalNote: 'incl. archived', metricActiveNote: 'injectable', metricCandidateNote: 'needs review', metricFadingNote: 'low strength',
        selectHint: 'Pick a memory on the left to see its details.',
      },
    }

    function interpolate(template, vars) {
      return String(template).replace(/\{(\w+)\}/g, (whole, key) => (vars[key] === undefined ? whole : String(vars[key])))
    }

    const CSS = [
      '.mm{display:flex;flex-direction:column;gap:14px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;container-type:inline-size}',
      '.mm-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}',
      '.mm-title{font-size:16px;font-weight:650;line-height:24px;letter-spacing:.2px}',
      '.mm-sub{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px;max-width:760px}',
      '.mm-head-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}',
      '.mm-btn{box-sizing:border-box;height:30px;padding:0 12px;border-radius:8px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;line-height:28px;cursor:pointer}',
      '.mm-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}.mm-btn:disabled{opacity:.45;cursor:default}',
      '.mm-btn-primary{border-color:transparent;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff}',
      '.mm-btn-danger{color:#f87171}',
      '.mm-panel{position:relative;overflow:hidden;border:1px solid var(--dsw-alias-border-l1);border-radius:16px;background:var(--dsw-alias-bg-layer-1);padding:16px;background-image:radial-gradient(120% 80% at 0% 0%,rgba(34,211,238,.10),transparent 55%),radial-gradient(100% 80% at 100% 0%,rgba(168,85,247,.10),transparent 55%)}',
      '.mm-metrics{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}',
      '.mm-metric{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:10px 12px;background:linear-gradient(180deg,rgba(255,255,255,.02),transparent)}',
      '.mm-metric-label{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px;text-transform:uppercase;letter-spacing:.08em}',
      '.mm-metric-value{font-size:22px;font-weight:650;line-height:30px;font-variant-numeric:tabular-nums}',
      '.mm-metric-note{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}',
      '.mm-budget{display:flex;flex-direction:column;gap:6px;margin-top:12px}',
      '.mm-bar{position:relative;height:8px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);overflow:hidden}',
      '.mm-bar-fill{position:absolute;inset:0 auto 0 0;border-radius:999px;background:linear-gradient(90deg,#22d3ee,#818cf8)}',
      '.mm-bar-fill.warn{background:linear-gradient(90deg,#f59e0b,#f97316)}.mm-bar-fill.bad{background:linear-gradient(90deg,#ef4444,#f97316)}',
      '.mm-tabs{display:flex;gap:6px;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:8px}',
      '.mm-tab{height:30px;padding:0 12px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;cursor:pointer}',
      '.mm-tab.on{color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}',
      '.mm-toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.mm-input,.mm-select,.mm-textarea{box-sizing:border-box;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px}',
      '.mm-input,.mm-select{height:30px;padding:0 10px}.mm-input{min-width:220px;flex:1}',
      '.mm-textarea{width:100%;min-height:84px;padding:8px 10px;resize:vertical;line-height:18px;font-family:inherit}',
      '.mm-master{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,.9fr);gap:12px;align-items:start}',
      '.mm-list{display:flex;flex-direction:column;gap:8px;max-height:620px;overflow:auto;padding-right:4px}',
      '.mm-detail-side{position:sticky;top:8px;margin-top:0;max-height:620px;overflow:auto}',
      '.mm-entry{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:10px 12px;background:var(--dsw-alias-bg-layer-1);cursor:pointer}',
      '.mm-entry:hover{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-interactive-bg-hover)}',
      '.mm-entry.on{border-color:rgba(99,102,241,.7);box-shadow:0 0 0 1px rgba(99,102,241,.25) inset}',
      '.mm-entry-top{display:flex;align-items:center;justify-content:space-between;gap:8px}',
      '.mm-entry-text{white-space:pre-wrap;font-size:12px;line-height:18px;max-height:54px;overflow:hidden}',
      '.mm-entry-meta{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px;color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}',
      '.mm-pill{box-sizing:border-box;height:20px;padding:0 8px;border-radius:999px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-caption);font-size:11px;line-height:20px}',
      '.mm-pill.active{background:rgba(34,197,94,.14);color:#22c55e}.mm-pill.candidate{background:rgba(245,158,11,.14);color:#f59e0b}',
      '.mm-pill.fading{background:rgba(168,85,247,.14);color:#c084fc}.mm-pill.archived,.mm-pill.disputed{background:rgba(239,68,68,.12);color:#f87171}',
      '.mm-entry-actions{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
      '.mm-mini{height:24px;padding:0 9px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer}',
      '.mm-mini:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}',
      '.mm-detail{display:flex;flex-direction:column;gap:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:12px;background:var(--dsw-alias-bg-layer-1);margin-top:10px}',
      '.mm-detail-text{white-space:pre-wrap;font-size:13px;line-height:20px}',
      '.mm-signals{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
      '.mm-signal{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 10px}',
      '.mm-signal-label{color:var(--dsw-alias-label-secondary);font-size:11px}.mm-signal-value{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums}',
      '.mm-notice{box-sizing:border-box;padding:8px 12px;border-radius:10px;font-size:12px;line-height:18px;background:var(--dsw-alias-bg-module-platform);color:var(--dsw-alias-label-secondary)}',
      '.mm-notice.ok{background:rgba(34,197,94,.12);color:#22c55e}.mm-notice.err{background:rgba(239,68,68,.12);color:#f87171}',
      '.mm-chat{display:flex;flex-direction:column;gap:8px;max-height:420px;overflow:auto;padding:4px 2px;margin-bottom:10px}',
      '.mm-bubble{border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:8px 10px;max-width:92%;background:var(--dsw-alias-bg-layer-1)}',
      '.mm-bubble.user{align-self:flex-end;background:rgba(99,102,241,.10)}',
      '.mm-bubble.assistant{align-self:flex-start}',
      '.mm-bubble-role{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px;margin-bottom:3px}',
      '.mm-ops{display:flex;flex-direction:column;gap:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:10px;margin-bottom:10px;background:var(--dsw-alias-bg-layer-1)}',
      '.mm-op{border-left:2px solid #6366f1;padding-left:8px;font-size:12px;line-height:18px}',
      '.mm-empty{color:var(--dsw-alias-label-secondary);font-size:12px;padding:18px 0;text-align:center}',
      '.mm-form{display:flex;flex-direction:column;gap:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:12px;background:var(--dsw-alias-bg-layer-1);margin-top:10px}',
      '.mm-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
      '.mm-field{display:flex;flex-direction:column;gap:4px;min-width:140px}',
      '.mm-label{color:var(--dsw-alias-label-secondary);font-size:11px;line-height:16px}',
      '.mm-hint{color:var(--dsw-alias-label-caption);font-size:11px;line-height:16px}',
      '.mm-trace{display:flex;flex-direction:column;gap:6px;max-height:360px;overflow:auto}',
      '.mm-trace-row{display:grid;grid-template-columns:150px 120px 60px 1fr;gap:8px;align-items:center;border-bottom:1px solid var(--dsw-alias-border-l1);padding:6px 0;font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.mm-trace-row b{color:var(--dsw-alias-label-primary);font-weight:600}',
      '.mm-settings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
      '.mm-danger-zone{display:flex;flex-direction:column;gap:8px;border-top:1px dashed var(--dsw-alias-border-l1);padding-top:10px;margin-top:10px}',
      '@container (max-width:1000px){.mm-master{grid-template-columns:1fr}.mm-detail-side{position:static;max-height:none}}',
      '@media (max-width:900px){.mm-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.mm-settings{grid-template-columns:1fr}.mm-signals{grid-template-columns:1fr}.mm-trace-row{grid-template-columns:1fr 1fr}}',
    ].join('\n')

    function api(path) {
      const relative = String(path).replace(/^\/+/, '')
      return typeof document === 'undefined' ? '/' + relative : new URL(relative, document.baseURI).pathname
    }

    async function call(path, body) {
      const init = body === undefined
        ? { headers: { 'cache-control': 'no-cache', 'x-memory-metabolism': '1' } }
        : { method: 'POST', headers: { 'content-type': 'application/json', 'cache-control': 'no-cache', 'x-memory-metabolism': '1' }, body: JSON.stringify(body) }
      const response = await fetch(api(path), init)
      const doc = await response.json().catch(() => ({}))
      if (!response.ok || doc.ok === false) throw new Error(doc.error || 'HTTP ' + response.status)
      return doc
    }

    function pct(value) { return Math.max(0, Math.min(100, Math.round((Number(value) || 0) * 100))) }
    function shortDate(value) { if (!value) return '—'; try { return new Date(value).toLocaleString() } catch { return String(value) } }
    function statusLabel(t, key) {
      const map = { active: 'statusActive', candidate: 'statusCandidate', fading: 'statusFading', archived: 'statusArchived', disputed: 'statusDisputed', excluded: 'statusExcluded' }
      return t(map[key] || key)
    }
    function typeLabel(t, key) {
      const map = { fact: 'typeFact', preference: 'typePreference', decision: 'typeDecision', pitfall: 'typePitfall', convention: 'typeConvention', reference: 'typeReference' }
      return t(map[key] || key)
    }
    function scopeLabel(t, entry) {
      if (entry.scope === 'project') return t('scopeProject') + ' · ' + entry.key
      if (entry.scope === 'reference') return t('scopeReference') + ' · ' + entry.key
      if (entry.scope === 'archive') return t('scopeArchive')
      return t('scopeGlobal')
    }

    function Bar({ value, tone }) {
      return h('div', { className: 'mm-bar' }, h('div', { className: 'mm-bar-fill ' + (tone || ''), style: { width: pct(value) + '%' } }))
    }
    function Pill({ status, text }) { return h('span', { className: 'mm-pill ' + (status || '') }, text || status) }

    function MemoryConsole(props) {
      const t = typeof props?.t === 'function' ? props.t : (key) => DICT.zh[key] ?? key
      const tr = (key, vars) => interpolate(t(key), vars || {})
      const [status, setStatus] = useState(null)
      const [entries, setEntries] = useState([])
      const [trace, setTrace] = useState([])
      const [tab, setTab] = useState('memory')
      const [filter, setFilter] = useState('all')
      const [query, setQuery] = useState('')
      const [selectedId, setSelectedId] = useState(null)
      const [loading, setLoading] = useState(true)
      const [notice, setNotice] = useState(null)
      const [busy, setBusy] = useState('')
      const [formOpen, setFormOpen] = useState(false)
      const [draft, setDraft] = useState({ content: '', scope: 'project', section: '', project: '' })
      const [editing, setEditing] = useState(null)
      const [editText, setEditText] = useState('')
      const [editSection, setEditSection] = useState('')
      const [settings, setSettings] = useState({})
      const [importReport, setImportReport] = useState(null)
      const [dupReport, setDupReport] = useState(null)
      const [importCwd, setImportCwd] = useState('')
      const [assistantInput, setAssistantInput] = useState('')
      const [assistantDoc, setAssistantDoc] = useState('')
      const [assistantDocName, setAssistantDocName] = useState('')
      const [assistantMessages, setAssistantMessages] = useState([])
      const [assistantOps, setAssistantOps] = useState([])
      const [assistantModel, setAssistantModel] = useState('')
      const [assistantBusy, setAssistantBusy] = useState('')

      useEffect(() => {
        if (!status) return
        setDraft((prev) => prev.project === '' ? { ...prev, project: status.lastProject || (status.projects && status.projects[0]) || '' } : prev)
      }, [status])

      const load = useCallback(async () => {
        setLoading(true)
        try {
          const [s, e, trc] = await Promise.all([
            call('/api/memory-metabolism/status'),
            call('/api/memory-metabolism/entries'),
            call('/api/memory-metabolism/trace'),
          ])
          setStatus(s); setEntries(e.entries || []); setTrace(trc.trace || []); setSettings({ ...(s.config || {}) }); setNotice(null)
        } catch (error) {
          setNotice({ kind: 'err', text: tr('error', { error: error.message }) })
        } finally { setLoading(false) }
      }, [])
      useEffect(() => { void load() }, [load])

      const selected = useMemo(() => entries.find((entry) => entry.id === selectedId) ?? null, [entries, selectedId])
      const candidates = useMemo(() => entries.filter((entry) => entry.status === 'candidate'), [entries])
      const visible = useMemo(() => {
        let list = entries
        if (filter !== 'all') list = list.filter((entry) => entry.status === filter)
        const q = query.trim().toLowerCase()
        if (q !== '') list = list.filter((entry) => (entry.text + ' ' + entry.section + ' ' + entry.key).toLowerCase().includes(q))
        return list
      }, [entries, filter, query])

      const feedback = async (id, signal) => {
        try { setBusy('feedback:' + id); await call('/api/memory-metabolism/feedback', { id, signal }); setNotice({ kind: 'ok', text: tr('feedbackDone') }); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const archive = async (id) => {
        try { setBusy('archive:' + id); await call('/api/memory-metabolism/archive', { id }); setNotice({ kind: 'ok', text: tr('archivedOne', { id }) }); if (selectedId === id) setSelectedId(null); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const approve = async (id) => {
        try { setBusy('approve:' + id); await call('/api/memory-metabolism/approve', { id }); setNotice({ kind: 'ok', text: tr('saved', { id }) }); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const saveNew = async () => {
        try { setBusy('save'); const doc = await call('/api/memory-metabolism/write', { content: draft.content, scope: draft.scope, section: draft.section || undefined, project: draft.scope === 'project' ? draft.project : undefined }); setNotice({ kind: 'ok', text: tr('saved', { id: doc.entry?.id || '' }) }); setDraft({ content: '', scope: 'project', section: '', project: draft.project }); setFormOpen(false); if (doc.entry?.id) setSelectedId(doc.entry.id); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const saveEdit = async () => {
        if (!editing) return
        try { setBusy('edit'); await call('/api/memory-metabolism/update', { id: editing.id, text: editText, section: editSection || editing.section }); setNotice({ kind: 'ok', text: tr('saved', { id: editing.id }) }); setEditing(null); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const saveSettings = async () => {
        try { setBusy('settings'); await call('/api/memory-metabolism/config', settings); setNotice({ kind: 'ok', text: tr('settingsSaved') }); await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const runImport = async (dryRun) => {
        try { setBusy(dryRun ? 'import-dry' : 'import-run'); const doc = await call('/api/memory-metabolism/import', { dryRun, cwd: importCwd.trim() || undefined }); setImportReport(doc); setNotice({ kind: 'ok', text: tr('importReport', { sources: doc.sources?.length || 0, imported: doc.imported || 0, skipped: doc.skippedDuplicates || 0 }) }); if (!dryRun) await load() }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }
      const runConsolidation = async () => {
        try { setBusy('consolidate'); const doc = await call('/api/memory-metabolism/consolidate', {}); setDupReport(doc); setNotice({ kind: 'ok', text: doc.duplicateGroups?.length ? tr('duplicateReport', { groups: doc.duplicateGroups.length, entries: doc.duplicateEntries }) : tr('noDuplicates') }) }
        catch (error) { setNotice({ kind: 'err', text: tr('error', { error: error.message }) }) }
        finally { setBusy('') }
      }

      const sendAssistant = async () => {
        const message = assistantInput.trim()
        if (message === '' && assistantDoc.trim() === '') return
        setAssistantBusy('send')
        setAssistantMessages((prev) => [...prev, { role: 'user', text: message || t('organizerDoc', { name: assistantDocName || 'document' }) }])
        try {
          const doc = await call('/api/memory-metabolism/assistant', {
            message,
            document: assistantDoc || undefined,
            project: status?.lastProject || undefined,
            history: assistantMessages.slice(-8).map((item) => ({ role: item.role, text: item.text })),
          })
          setAssistantOps(doc.operations || [])
          setAssistantModel(doc.model || '')
          const suffix = Array.isArray(doc.warnings) && doc.warnings.length ? '\n\n(' + doc.warnings.join('; ') + ')' : ''
          setAssistantMessages((prev) => [...prev, { role: 'assistant', text: (doc.reply || t('organizerNoOps')) + suffix }])
          setAssistantInput('')
          setAssistantDoc('')
          setAssistantDocName('')
        } catch (error) {
          setAssistantMessages((prev) => [...prev, { role: 'assistant', text: tr('error', { error: error.message }) }])
        } finally {
          setAssistantBusy('')
        }
      }
      const applyAssistant = async () => {
        if (assistantOps.length === 0) return
        setAssistantBusy('apply')
        try {
          const doc = await call('/api/memory-metabolism/assistant/apply', {
            operations: assistantOps,
            project: status?.lastProject || undefined,
          })
          const ok = (doc.results || []).filter((item) => item.ok).length
          setNotice({ kind: 'ok', text: tr('organizerApplied', { ok, total: assistantOps.length }) })
          setAssistantMessages((prev) => [...prev, { role: 'assistant', text: tr('organizerApplied', { ok, total: assistantOps.length }) }])
          setAssistantOps([])
          await load()
        } catch (error) {
          setNotice({ kind: 'err', text: tr('error', { error: error.message }) })
        } finally {
          setAssistantBusy('')
        }
      }
      const discardAssistant = () => setAssistantOps([])
      const clearAssistant = () => {
        setAssistantMessages([])
        setAssistantOps([])
        setAssistantInput('')
        setAssistantDoc('')
        setAssistantDocName('')
        setAssistantModel('')
      }
      const pickAssistantDoc = async (event) => {
        const file = event.target.files?.[0]
        if (!file) return
        const text = await file.text()
        setAssistantDoc(text)
        setAssistantDocName(file.name)
        event.target.value = ''
      }

      const budget = status?.budget || 1
      const used = status?.chars || 0
      const usedRatio = used / Math.max(1, budget)
      const budgetTone = usedRatio > 0.95 ? 'bad' : usedRatio > 0.8 ? 'warn' : ''

      const entryCard = (entry) => h('div', {
        key: entry.id, className: 'mm-entry' + (selectedId === entry.id ? ' on' : ''), onClick: () => setSelectedId(entry.id),
      },
        h('div', { className: 'mm-entry-top' }, h('div', { className: 'mm-entry-text' }, entry.text), h(Pill, { status: entry.status, text: statusLabel(t, entry.status) })),
        h('div', { className: 'mm-entry-meta' },
          h('span', null, scopeLabel(t, entry)),
          h('span', null, entry.section), h('span', null, typeLabel(t, entry.type)),
          h('span', null, '强度 ' + pct(entry.retention) + '%'),
          h('span', null, '信任 ' + pct(entry.trust) + '%'),
          h('span', null, '最近 ' + (entry.lastUsed ? shortDate(entry.lastUsed) : '从未')),
        ),
        h('div', { className: 'mm-entry-actions', onClick: (event) => event.stopPropagation() },
          h('button', { className: 'mm-mini', onClick: () => void feedback(entry.id, 'useful') }, t('useful')),
          h('button', { className: 'mm-mini', onClick: () => void feedback(entry.id, 'not_useful') }, t('notUseful')),
          h('button', { className: 'mm-mini', onClick: () => void feedback(entry.id, 'wrong') }, t('wrong')),
          h('button', { className: 'mm-mini', onClick: () => void archive(entry.id) }, t('archive')),
        ),
      )

      return h('div', { className: 'mm' },
        h('style', null, CSS),
        h('div', { className: 'mm-head' },
          h('div', null,
            h('div', { className: 'mm-title' }, t('title')),
            h('div', { className: 'mm-sub' }, t('subtitle')),
            h('div', { className: 'mm-hint', style: { marginTop: 6 } }, t('lastProject') + ': ' + (status?.lastProject || '—') + ' · ' + t('dataDir') + ': ' + (status?.dataDir || '—')),
          ),
          h('div', { className: 'mm-head-actions' },
            h('button', { className: 'mm-btn', onClick: () => void load(), disabled: loading || busy !== '' }, loading ? t('loading') : t('refresh')),
            h('button', { className: 'mm-btn mm-btn-primary', onClick: () => setFormOpen((open) => !open) }, t('add')),
          ),
        ),
        notice ? h('div', { className: 'mm-notice ' + notice.kind }, notice.text) : null,
        h('div', { className: 'mm-panel' },
          h('div', { className: 'mm-metrics' },
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('total')), h('div', { className: 'mm-metric-value' }, String(status?.counts?.total ?? '—')), h('div', { className: 'mm-metric-note' }, t('metricTotalNote'))),
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('active')), h('div', { className: 'mm-metric-value' }, String(status?.counts?.active ?? '—')), h('div', { className: 'mm-metric-note' }, t('metricActiveNote'))),
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('candidate')), h('div', { className: 'mm-metric-value' }, String(status?.counts?.candidate ?? '—')), h('div', { className: 'mm-metric-note' }, t('metricCandidateNote'))),
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('fading')), h('div', { className: 'mm-metric-value' }, String(status?.counts?.fading ?? '—')), h('div', { className: 'mm-metric-note' }, t('metricFadingNote'))),
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('budget')), h('div', { className: 'mm-metric-value' }, pct(usedRatio) + '%'), h('div', { className: 'mm-metric-note' }, used + ' / ' + budget)),
          ),
          h('div', { className: 'mm-budget' }, h(Bar, { value: usedRatio, tone: budgetTone }), h('div', { className: 'mm-hint' }, '注入预算按每个文件各自计算；超过 100% 时只注入截断后的内容。')),
        ),
        formOpen ? h('div', { className: 'mm-form' },
          h('div', { className: 'mm-label' }, t('newTitle')),
          h('textarea', { className: 'mm-textarea', placeholder: t('contentPlaceholder'), value: draft.content, onChange: (event) => setDraft({ ...draft, content: event.target.value }) }),
          h('div', { className: 'mm-row' },
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('scope')),
              h('select', { className: 'mm-select', value: draft.scope, onChange: (event) => setDraft({ ...draft, scope: event.target.value }) },
                h('option', { value: 'project' }, t('scopeProject')), h('option', { value: 'global' }, t('scopeGlobal')), h('option', { value: 'reference' }, t('scopeReference')))),
            h('label', { className: 'mm-field', style: { flex: 1 } }, h('span', { className: 'mm-label' }, t('section')), h('input', { className: 'mm-input', value: draft.section, placeholder: '项目约定', onChange: (event) => setDraft({ ...draft, section: event.target.value }) })),
            draft.scope === 'project' ? h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('projectKey')), h('input', { className: 'mm-input', value: draft.project, placeholder: 'project-key', onChange: (event) => setDraft({ ...draft, project: event.target.value }) })) : null,
            h('button', { className: 'mm-btn mm-btn-primary', disabled: busy !== '' || draft.content.trim() === '', onClick: () => void saveNew() }, busy === 'save' ? t('saving') : t('save')),
            h('button', { className: 'mm-btn', onClick: () => setFormOpen(false) }, t('cancel')),
          ),
        ) : null,
        h('div', { className: 'mm-tabs' },
          h('button', { className: 'mm-tab' + (tab === 'memory' ? ' on' : ''), onClick: () => setTab('memory') }, t('tabMemory')),
          h('button', { className: 'mm-tab' + (tab === 'candidates' ? ' on' : ''), onClick: () => setTab('candidates') }, t('tabCandidates') + ' (' + candidates.length + ')'),
          h('button', { className: 'mm-tab' + (tab === 'session' ? ' on' : ''), onClick: () => setTab('session') }, t('tabSession')),
          h('button', { className: 'mm-tab' + (tab === 'organizer' ? ' on' : ''), onClick: () => setTab('organizer') }, t('tabOrganizer')),
          h('button', { className: 'mm-tab' + (tab === 'settings' ? ' on' : ''), onClick: () => setTab('settings') }, t('tabSettings')),
        ),
        tab === 'memory' ? h('div', null,
          h('div', { className: 'mm-toolbar', style: { marginBottom: 8 } },
            h('input', { className: 'mm-input', placeholder: t('search'), value: query, onChange: (event) => setQuery(event.target.value) }),
            h('select', { className: 'mm-select', value: filter, onChange: (event) => setFilter(event.target.value) },
              h('option', { value: 'all' }, t('all')), h('option', { value: 'active' }, t('active')), h('option', { value: 'candidate' }, t('candidate')),
              h('option', { value: 'fading' }, t('fading')), h('option', { value: 'archived' }, t('archived')), h('option', { value: 'disputed' }, t('disputed'))),
          ),
          h('div', { className: 'mm-master' },
            h('div', { className: 'mm-list' }, visible.length === 0 ? h('div', { className: 'mm-empty' }, t('empty')) : visible.map(entryCard)),
            selected ? h('div', { className: 'mm-detail mm-detail-side' },
              h('div', { className: 'mm-row', style: { justifyContent: 'space-between' } },
                h('div', { className: 'mm-entry-meta', style: { marginTop: 0 } }, h(Pill, { status: selected.status, text: statusLabel(t, selected.status) }), h('span', null, selected.section), h('span', null, scopeLabel(t, selected)), h('span', null, selected.id)),
                h('div', { className: 'mm-row' },
                  h('button', { className: 'mm-btn mm-btn-primary', onClick: () => { setEditing(selected); setEditText(selected.text); setEditSection(selected.section) } }, t('edit')),
                  h('button', { className: 'mm-btn mm-btn-danger', onClick: () => void archive(selected.id) }, t('archive')))),
              h('div', { className: 'mm-detail-text' }, selected.text),
              h('div', { className: 'mm-signals' },
                h('div', { className: 'mm-signal' }, h('div', { className: 'mm-signal-label' }, t('strength')), h('div', { className: 'mm-signal-value' }, pct(selected.retention) + '%')),
                h('div', { className: 'mm-signal' }, h('div', { className: 'mm-signal-label' }, t('trust')), h('div', { className: 'mm-signal-value' }, pct(selected.trust) + '%')),
                h('div', { className: 'mm-signal' }, h('div', { className: 'mm-signal-label' }, t('useCount')), h('div', { className: 'mm-signal-value' }, String(selected.useCount || 0)))),
              h('div', { className: 'mm-row' },
                h('button', { className: 'mm-mini', onClick: () => void feedback(selected.id, 'useful') }, t('useful')),
                h('button', { className: 'mm-mini', onClick: () => void feedback(selected.id, 'not_useful') }, t('notUseful')),
                h('button', { className: 'mm-mini', onClick: () => void feedback(selected.id, 'wrong') }, t('wrong')),
                h('span', { className: 'mm-hint' }, t('source') + ' ' + selected.source + ' · ' + typeLabel(t, selected.type) + ' · ' + shortDate(selected.created))),
            ) : h('div', { className: 'mm-detail mm-detail-side mm-empty' }, t('selectHint')),
          ),
        ) : null,
        tab === 'candidates' ? h('div', null,
          h('div', { className: 'mm-hint', style: { marginBottom: 8 } }, t('candidateHint')),
          candidates.length === 0 ? h('div', { className: 'mm-empty' }, t('noCandidates')) : h('div', { className: 'mm-list' }, candidates.map((entry) => h('div', { key: entry.id, className: 'mm-entry' },
            h('div', { className: 'mm-entry-text' }, entry.text),
            h('div', { className: 'mm-entry-meta' }, h('span', null, entry.section), h('span', null, entry.id)),
            h('div', { className: 'mm-entry-actions' },
              h('button', { className: 'mm-btn mm-btn-primary', disabled: busy !== '', onClick: () => void approve(entry.id) }, t('approve')),
              h('button', { className: 'mm-btn mm-btn-danger', disabled: busy !== '', onClick: () => void archive(entry.id) }, t('reject'))),
          ))),
        ) : null,
        tab === 'session' ? h('div', null,
          trace.length === 0 ? h('div', { className: 'mm-empty' }, t('noTrace')) : h('div', { className: 'mm-trace' },
            h('div', { className: 'mm-trace-row' }, h('b', null, t('traceTime')), h('b', null, t('traceProject')), h('b', null, t('traceCount')), h('b', null, t('traceIds'))),
            trace.slice().reverse().map((row, index) => h('div', { className: 'mm-trace-row', key: index }, h('span', null, shortDate(row.time)), h('span', null, row.project || '—'), h('span', null, String((row.ids || []).length)), h('span', null, (row.ids || []).slice(0, 6).join(', ') + ((row.ids || []).length > 6 ? '…' : ''))))),
        ) : null,
        tab === 'organizer' ? h('div', null,
          h('div', { className: 'mm-hint', style: { marginBottom: 8 } }, t('organizerHint')),
          h('div', { className: 'mm-notice', style: { marginBottom: 10 } }, t('organizerWarning')),
          h('div', { className: 'mm-chat' },
            assistantMessages.length === 0
              ? h('div', { className: 'mm-empty' }, t('organizerEmpty'))
              : assistantMessages.map((message, index) => h('div', { key: index, className: 'mm-bubble ' + (message.role === 'user' ? 'user' : 'assistant') },
                  h('div', { className: 'mm-bubble-role' }, message.role === 'user' ? t('organizerUser') : t('organizerAssistant')),
                  h('div', { className: 'mm-detail-text' }, message.text),
                )),
          ),
          assistantOps.length > 0 ? h('div', { className: 'mm-ops' },
            h('div', { className: 'mm-label' }, t('organizerOps')),
            assistantOps.map((operation, index) => h('div', { key: index, className: 'mm-op' },
              h('b', null, operation.op),
              h('span', null, ' ' + (operation.op === 'merge' ? (operation.ids || []).join(' + ') : (operation.id || operation.section || ''))),
              h('div', { className: 'mm-hint' }, String(operation.content || operation.text || operation.reason || '').slice(0, 260)),
            )),
            h('div', { className: 'mm-row' },
              h('button', { className: 'mm-btn mm-btn-primary', disabled: assistantBusy !== '', onClick: () => void applyAssistant() }, t('organizerApply')),
              h('button', { className: 'mm-btn', onClick: discardAssistant }, t('organizerDiscard')),
            ),
          ) : null,
          h('div', { className: 'mm-form' },
            assistantDocName ? h('div', { className: 'mm-row' },
              h('span', { className: 'mm-hint' }, tr('organizerDoc', { name: assistantDocName })),
              h('button', { className: 'mm-mini', onClick: () => { setAssistantDoc(''); setAssistantDocName('') } }, t('organizerClearDoc')),
            ) : null,
            h('textarea', { className: 'mm-textarea', placeholder: t('organizerPlaceholder'), value: assistantInput, onChange: (event) => setAssistantInput(event.target.value) }),
            h('div', { className: 'mm-row' },
              h('label', { className: 'mm-btn', style: { cursor: 'pointer' } }, t('organizerAttach'),
                h('input', { type: 'file', accept: '.md,.txt,.json,.csv,text/plain,text/markdown,application/json', style: { display: 'none' }, onChange: (event) => void pickAssistantDoc(event) })),
              h('button', { className: 'mm-btn mm-btn-primary', disabled: assistantBusy !== '', onClick: () => void sendAssistant() }, assistantBusy === 'send' ? t('organizerBusy') : t('organizerSend')),
              h('button', { className: 'mm-btn', onClick: clearAssistant }, t('organizerClearChat')),
              assistantModel ? h('span', { className: 'mm-hint' }, tr('organizerModel', { model: assistantModel })) : null,
            ),
          ),
        ) : null,
        tab === 'settings' ? h('div', null,
          h('div', { className: 'mm-settings' },
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('writeThreshold')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.writeThreshold ?? '', onChange: (event) => setSettings({ ...settings, writeThreshold: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('candidateThreshold')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.candidateThreshold ?? '', onChange: (event) => setSettings({ ...settings, candidateThreshold: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('maxInjectionChars')), h('input', { className: 'mm-input', type: 'number', min: '500', step: '100', value: settings.maxInjectionChars ?? '', onChange: (event) => setSettings({ ...settings, maxInjectionChars: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('retrieveTopK')), h('input', { className: 'mm-input', type: 'number', min: '1', step: '1', value: settings.retrieveTopK ?? '', onChange: (event) => setSettings({ ...settings, retrieveTopK: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('staleDays')), h('input', { className: 'mm-input', type: 'number', min: '1', step: '1', value: settings.staleDays ?? '', onChange: (event) => setSettings({ ...settings, staleDays: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('archiveRetrievability')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.archiveRetrievability ?? '', onChange: (event) => setSettings({ ...settings, archiveRetrievability: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('assistantModel')), h('input', { className: 'mm-input', value: settings.assistantModel ?? '', placeholder: 'provider/model', onChange: (event) => setSettings({ ...settings, assistantModel: event.target.value }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('assistantMaxInputChars')), h('input', { className: 'mm-input', type: 'number', min: '1000', step: '1000', value: settings.assistantMaxInputChars ?? '', onChange: (event) => setSettings({ ...settings, assistantMaxInputChars: Number(event.target.value) }) })),
          ),
          h('div', { className: 'mm-row', style: { marginTop: 10 } }, h('button', { className: 'mm-btn mm-btn-primary', disabled: busy !== '', onClick: () => void saveSettings() }, t('saveSettings')), h('span', { className: 'mm-hint' }, status?.dataDir || '')),
          h('div', { className: 'mm-danger-zone' },
            h('div', { className: 'mm-label' }, t('migration')), h('div', { className: 'mm-hint' }, t('migrationHint')),
            h('div', { className: 'mm-row' }, h('input', { className: 'mm-input', value: importCwd, placeholder: t('workspacePathPlaceholder'), onChange: (event) => setImportCwd(event.target.value) })),
            h('div', { className: 'mm-row' }, h('button', { className: 'mm-btn', disabled: busy !== '', onClick: () => void runImport(true) }, t('dryRun')), h('button', { className: 'mm-btn', disabled: busy !== '', onClick: () => void runImport(false) }, t('runImport'))),
            importReport ? h('div', { className: 'mm-hint' }, tr('importReport', { sources: importReport.sources?.length || 0, imported: importReport.imported || 0, skipped: importReport.skippedDuplicates || 0 })) : null),
          h('div', { className: 'mm-danger-zone' },
            h('div', { className: 'mm-label' }, t('consolidation')), h('div', { className: 'mm-hint' }, t('consolidationHint')),
            h('div', { className: 'mm-row' }, h('button', { className: 'mm-btn', disabled: busy !== '', onClick: () => void runConsolidation() }, t('runConsolidation'))),
            dupReport ? h('div', { className: 'mm-hint' }, dupReport.duplicateGroups?.length ? tr('duplicateReport', { groups: dupReport.duplicateGroups.length, entries: dupReport.duplicateEntries }) : t('noDuplicates')) : null),
        ) : null,
        editing ? h('div', { className: 'mm-form' },
          h('div', { className: 'mm-label' }, '编辑 ' + editing.id),
          h('textarea', { className: 'mm-textarea', value: editText, onChange: (event) => setEditText(event.target.value) }),
          h('div', { className: 'mm-row' },
            h('input', { className: 'mm-input', value: editSection, onChange: (event) => setEditSection(event.target.value), placeholder: '章节' }),
            h('button', { className: 'mm-btn mm-btn-primary', disabled: busy !== '', onClick: () => void saveEdit() }, t('save')),
            h('button', { className: 'mm-btn', onClick: () => setEditing(null) }, t('cancel'))),
        ) : null,
      )
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        const locale = (() => { try { return typeof ctx.get === 'function' ? ctx.get('locale') : undefined } catch { return undefined } })()
        const canLocalize = locale !== undefined && typeof locale.register === 'function' && typeof locale.bind === 'function'
        let t = (key) => DICT.zh[key] ?? key
        let localized = false
        if (canLocalize) {
          try {
            ctx.effect(() => locale.register(NS, DICT), 'dsh-memory-metabolism: dictionaries')
            const bound = locale.bind(NS)
            if (typeof bound === 'function') { t = bound; localized = true }
          } catch { t = (key) => DICT.zh[key] ?? key; localized = false }
        }
        const options = { name: 'settings.section', id: 'dsh-memory-metabolism.settings', order: 54 }
        if (localized) { options.label = () => t('nav'); options.locale = NS; options.inject = () => ({ t }) }
        else { options.label = DICT.zh.nav; options.inject = () => ({ t }) }
        ctx.slots.inject('settings.section', () => ctx.slots.register(options, MemoryConsole))
      },
    }
  },
})