window.__ModuleLoader__.load({
  id: 'dsh-memory-metabolism',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useMemo, useRef, useState } = React
    const NS = 'dsh-memory-metabolism'
    const REPO_URL = 'https://github.com/Venpor/dsh-memory-metabolism'
    const NPM_URL = 'https://www.npmjs.com/package/dsh-memory-metabolism'

    const DICT = {
      zh: {
        nav: '记忆代谢', title: '记忆代谢',
        subtitle: '本地 Markdown 记忆：写入、遗忘、召回、巩固都在这里。默认只读，点编辑才改。',
        refresh: '刷新', loading: '读取中…',
        total: '总条目', active: '活跃', candidate: '候选', fading: '淡忘', budget: '注入预算', injectHint: '全局常驻记忆占用；项目与参考不计入这张卡，实际注入按文件分别裁剪。',
        project: '当前项目', lastProject: '最近项目', projectKey: '项目 key', dataDir: '数据目录',
        tabMemory: '记忆', tabCandidates: '候选', tabSession: '本次会话', tabOrganizer: '整理', tabSettings: '设置', tabAbout: '关于',
        aboutVersion: '当前版本', aboutLicense: '开源协议', aboutRepo: '仓库地址', aboutNpm: 'npm 包',
        aboutTagline: '本地 Markdown 记忆：写入门、FSRS 留存、BM25 + MMR 召回、参考文档按需读。',
        aboutStar: '去点 Star', aboutStarHint: '如果这个插件对你的记忆整理有帮助，欢迎在 GitHub 点个 Star。',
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
        wbTitle: '记忆代谢', wbSubtitle: '本地 Markdown 记忆助手', wbPlugin: '插件', wbLocal: '本地', wbMarkdown: 'Markdown',
        wbRefresh: '刷新', wbOrganize: '整理', wbNewChat: '新建对话', wbSettings: '设置',
        wbTotal: '记忆总量', wbActive: '活跃', wbCandidate: '候选', wbFading: '淡忘', wbInjected: '全局常驻', wbTotalChars: '总字符', wbProject: '当前项目', wbThreads: '对话', wbPending: '待整理',
        wbFlow: '代谢流程', wbWrite: '写入', wbRecall: '召回', wbArchive: '归档', wbDisputed: '争议',
        wbChats: '对话', wbNew: '新对话', wbEmptyThreads: '还没有对话。新建一个开始。',
        wbLocalOnly: '本地 · 仅记忆工具', wbInput: '把文档或指令发给记忆助手…', wbSend: '发送', wbStop: '停止', wbAttach: '附文本文件', wbAttached: '已附：{name}', wbRemove: '移除',
        wbYou: '你', wbAssistant: '助手', wbThinking: '思考中…', wbNoMessages: '发第一条消息，让助手帮你整理或导入记忆。',
        wbRename: '重命名', wbFork: 'Fork', wbDelete: '删除', wbCancel: '取消', wbSave: '保存', wbConfirmDelete: '删除这个对话？',
        wbOrganizer: '整理记忆', wbCandidates: '候选', wbDuplicates: '重复组', wbDuplicateEntries: '涉及条目', wbFadingItems: '淡忘', wbScan: '扫描重复', wbAskOrganizer: '让助手整理', wbNoDup: '没有发现重复。', wbOrganizerHint: '先扫描，再让助手给出方案；不会自动改。',
        wbModel: '模型', wbAuto: '自动', wbHistory: '历史预算', wbRounds: '最大工具轮数', wbDocLimit: '文档上限', wbSaveSettings: '保存设置', wbSettingsSaved: '设置已保存。', wbClose: '关闭',
        wbProjects: '项目', wbThreadProject: '项目', wbError: '出错：{error}', wbStopped: '已停止。', wbToolSearch: '搜索记忆', wbToolRead: '读取记忆', wbToolStatus: '记忆状态', wbToolConsolidate: '重复检查', wbToolApply: '应用记忆', wbToolReference: '读取参考',
        wbTools: '工具', wbDeleteHint: '删除后不可恢复。', wbModelHint: '只用于本插件聊天，不影响主会话。',
        wbMemory: '记忆条目', wbAssistantPanel: '记忆助手', wbSearchMemory: '搜索记忆…', wbAll: '全部', wbNoMemory: '没有匹配的条目。',
        wbAutoOrganize: '自动整理', wbAutoOrganizeHint: '默认关闭。开启后每段请求安静即后台提炼日志和候选，重启 DSH 生效；不会自动改人格或归档。',
        wbDiagnostics: '诊断', wbInjectionPreview: '注入预览', wbLastInjections: '最近注入', wbOrganizerState: '自动整理器', wbErrors: '最近错误', wbNoDiagnostics: '暂无诊断数据。', wbPreviewTotal: '合计', wbTruncated: '已截断', wbDiagRefresh: '刷新诊断', wbNoErrors: '没有记录错误。', wbNoOrganizer: '还没有运行记录。',
        wbAllProjectsChars: '全部项目合计', wbProjectFilter: '项目', wbAllProjects: '全部项目', wbOpening: '正在打开…',
        wbOpened: '已打开：{path}', wbCopyPath: '复制数据路径', wbPathCopied: '路径已复制。', wbInjectedNote: '全局常驻，不含项目',
        wbFileEntries: '文件入口', wbOpenData: '数据目录', wbOpenGlobal: '全局记忆', wbOpenProject: '项目记忆', wbOpenPersona: '插件人格', wbOpenConventions: '协作约定', wbOpenHostPersona: 'AGENTS.md', wbOpenReferences: '参考文档', wbOpenChats: '对话记录', wbMoved: '已重新分级。', wbMoveToGlobal: '移到用户级', wbMoveToProject: '移到项目级', wbNoForget: '免遗忘', wbOpenFailed: '打开失败：{error}', wbPathHint: '只打开已知文件/目录，不接受任意路径。',
        wbUseful: '有用', wbApprove: '批准', wbArchiveConfirm: '归档这条记忆？归档后不再注入，但不会物理删除。', wbMemoryHint: '主区域直接浏览和操作；助手只在需要时处理。', wbRetention: '留存', wbShowAssistant: '显示助手', wbHideAssistant: '收起助手', wbDirectAction: '直接操作',
        wbReferences: '参考文档', wbReferencesHint: '长文档按需读取，不占注入预算；正文不进上下文。', wbNoReferences: '还没有参考文档。把 .md 放进 reference/ 目录即可。', wbReferenceOpen: '打开文件', wbReferencePreview: '预览', wbReferenceClose: '收起预览', wbReferenceSize: '大小', wbReferenceUpdated: '更新', wbReferenceReadFailed: '读取失败：{error}', wbStability: '强度', wbRehearsals: '复述', wbMerged: '已合并',
      },
      en: {
        nav: 'Memory metabolism', title: 'Memory metabolism',
        subtitle: 'Local Markdown memory: write, forget, retrieve and consolidate. Read-only until you press Edit.',
        refresh: 'Refresh', loading: 'Reading…',
        total: 'Entries', active: 'Active', candidate: 'Candidates', fading: 'Fading', budget: 'Injection budget', injectHint: 'Global resident memory only; project and reference are separate, and injection is clipped per file.',
        project: 'Project', lastProject: 'Last project', projectKey: 'Project key', dataDir: 'Data directory',
        tabMemory: 'Memory', tabCandidates: 'Candidates', tabSession: 'This session', tabOrganizer: 'Organize', tabSettings: 'Settings', tabAbout: 'About',
        aboutVersion: 'Version', aboutLicense: 'License', aboutRepo: 'Repository', aboutNpm: 'npm package',
        aboutTagline: 'Local Markdown memory with a write gate, FSRS retention, BM25 + MMR retrieval and on-demand references.',
        aboutStar: 'Star on GitHub', aboutStarHint: 'If this plugin helps your memory workflow, a GitHub star is welcome.',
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
        wbTitle: 'Memory metabolism', wbSubtitle: 'Local Markdown memory assistant', wbPlugin: 'Plugin', wbLocal: 'Local', wbMarkdown: 'Markdown',
        wbRefresh: 'Refresh', wbOrganize: 'Organize', wbNewChat: 'New chat', wbSettings: 'Settings',
        wbTotal: 'Memories', wbActive: 'Active', wbCandidate: 'Candidates', wbFading: 'Fading', wbInjected: 'Global resident', wbTotalChars: 'Total chars', wbProject: 'Current project', wbThreads: 'Chats', wbPending: 'To organize',
        wbFlow: 'Metabolism flow', wbWrite: 'Write', wbRecall: 'Recall', wbArchive: 'Archive', wbDisputed: 'Disputed',
        wbChats: 'Chats', wbNew: 'New chat', wbEmptyThreads: 'No conversations yet. Start one.',
        wbLocalOnly: 'Local · memory tools only', wbInput: 'Send a document or instruction to the memory assistant…', wbSend: 'Send', wbStop: 'Stop', wbAttach: 'Attach text file', wbAttached: 'Attached: {name}', wbRemove: 'Remove',
        wbYou: 'You', wbAssistant: 'Assistant', wbThinking: 'Thinking…', wbNoMessages: 'Send the first message to organize or import memory.',
        wbRename: 'Rename', wbFork: 'Fork', wbDelete: 'Delete', wbCancel: 'Cancel', wbSave: 'Save', wbConfirmDelete: 'Delete this conversation?',
        wbOrganizer: 'Organize memory', wbCandidates: 'Candidates', wbDuplicates: 'Duplicate groups', wbDuplicateEntries: 'Entries involved', wbFadingItems: 'Fading', wbScan: 'Scan duplicates', wbAskOrganizer: 'Ask the assistant', wbNoDup: 'No duplicates found.', wbOrganizerHint: 'Scan first, then ask the assistant for a plan; nothing is applied automatically.',
        wbModel: 'Model', wbAuto: 'Auto', wbHistory: 'History budget', wbRounds: 'Max tool rounds', wbDocLimit: 'Document limit', wbSaveSettings: 'Save settings', wbSettingsSaved: 'Settings saved.', wbClose: 'Close',
        wbProjects: 'Projects', wbThreadProject: 'Project', wbError: 'Error: {error}', wbStopped: 'Stopped.', wbToolSearch: 'Search memory', wbToolRead: 'Read memory', wbToolStatus: 'Memory status', wbToolConsolidate: 'Duplicate scan', wbToolApply: 'Apply memory', wbToolReference: 'Read reference',
        wbTools: 'Tools', wbDeleteHint: 'This cannot be undone.', wbModelHint: 'Only for this plugin chat; does not affect the main session.',
        wbMemory: 'Memories', wbAssistantPanel: 'Memory assistant', wbSearchMemory: 'Search memories…', wbAll: 'All', wbNoMemory: 'No matching memories.',
        wbAutoOrganize: 'Auto-organize', wbAutoOrganizeHint: 'After a request settles, extract a daily log and memory candidates in the background; never edits persona or archives on its own.',
        wbDiagnostics: 'Diagnostics', wbInjectionPreview: 'Injection preview', wbLastInjections: 'Recent injections', wbOrganizerState: 'Auto organizer', wbErrors: 'Recent errors', wbNoDiagnostics: 'No diagnostics yet.', wbPreviewTotal: 'Total', wbTruncated: 'truncated', wbDiagRefresh: 'Refresh diagnostics', wbNoErrors: 'No recorded errors.', wbNoOrganizer: 'No organizer run yet.',
        wbAllProjectsChars: 'all projects total', wbProjectFilter: 'Project', wbAllProjects: 'All projects', wbOpening: 'Opening…',
        wbOpened: 'Opened: {path}', wbCopyPath: 'Copy data path', wbPathCopied: 'Path copied.', wbInjectedNote: 'global resident, excluding projects',
        wbFileEntries: 'File entries', wbOpenData: 'Data folder', wbOpenGlobal: 'Global memory', wbOpenProject: 'Project memory', wbOpenPersona: 'Plugin persona', wbOpenConventions: 'Conventions', wbOpenHostPersona: 'AGENTS.md', wbOpenReferences: 'References', wbOpenChats: 'Chat logs', wbMoved: 'Reclassified.', wbMoveToGlobal: 'Move to user', wbMoveToProject: 'Move to project', wbNoForget: 'No-forget', wbOpenFailed: 'Open failed: {error}', wbPathHint: 'Only known files/folders can be opened; arbitrary paths are rejected.',
        wbUseful: 'Useful', wbApprove: 'Approve', wbArchiveConfirm: 'Archive this memory? It will stop being injected, but is not deleted.', wbMemoryHint: 'Browse and act directly in the main area; use the assistant only when needed.', wbRetention: 'Retention', wbShowAssistant: 'Show assistant', wbHideAssistant: 'Hide assistant', wbDirectAction: 'Direct actions',
        wbReferences: 'Reference docs', wbReferencesHint: 'Long documents are read on demand and never enter the injection budget.', wbNoReferences: 'No reference docs yet. Put .md files in reference/.', wbReferenceOpen: 'Open file', wbReferencePreview: 'Preview', wbReferenceClose: 'Hide preview', wbReferenceSize: 'Size', wbReferenceUpdated: 'Updated', wbReferenceReadFailed: 'Read failed: {error}', wbStability: 'Stability', wbRehearsals: 'Rehearsals', wbMerged: 'Merged',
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
      '.mm-tabs{display:flex;flex-wrap:wrap;gap:6px;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:8px}',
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
      '.mm-about-hint{color:var(--dsw-alias-label-caption);font-size:10px;line-height:15px}',
      '.mm-trace{display:flex;flex-direction:column;gap:6px;max-height:360px;overflow:auto}',
      '.mm-trace-row{display:grid;grid-template-columns:150px 120px 60px 1fr;gap:8px;align-items:center;border-bottom:1px solid var(--dsw-alias-border-l1);padding:6px 0;font-size:11px;color:var(--dsw-alias-label-secondary)}',
      '.mm-trace-row b{color:var(--dsw-alias-label-primary);font-weight:600}',
      '.mm-settings{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}',
      '.mm-danger-zone{display:flex;flex-direction:column;gap:8px;border-top:1px dashed var(--dsw-alias-border-l1);padding-top:10px;margin-top:10px}',
      '.mm-about{display:flex;flex-direction:column;gap:12px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;padding:14px;background:var(--dsw-alias-bg-layer-1)}',
      '.mm-about-head{display:flex;align-items:center;gap:10px}',
      '.mm-about-name{font-size:15px;font-weight:650;line-height:22px}',
      '.mm-about-sub{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary)}',
      '.mm-about-links{display:grid;grid-template-columns:auto minmax(0,1fr);gap:6px 14px;font-size:12px;line-height:18px;align-items:baseline}',
      '.mm-about-links a{color:var(--dsw-alias-label-primary);text-decoration:underline;text-underline-offset:2px;word-break:break-all}',
      '.mm-about-star{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:8px;background:#1fa9bd;color:#fff;font-size:12px;text-decoration:none;white-space:nowrap}',
      '.mm-about-star:hover{filter:brightness(1.06)}',
      '@container (max-width:1000px){.mm-master{grid-template-columns:1fr}.mm-detail-side{position:static;max-height:none}}',
      '@media (max-width:900px){.mm-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.mm-settings{grid-template-columns:1fr}.mm-signals{grid-template-columns:1fr}.mm-trace-row{grid-template-columns:1fr 1fr}}',
    ].join('\n')

    async function request(path, method, body) {
      const init = { method: method || 'GET', headers: { 'cache-control': 'no-cache', 'x-memory-metabolism': '1' } }
      if (body !== undefined) {
        init.headers['content-type'] = 'application/json'
        init.body = JSON.stringify(body)
      }
      const response = await fetch(api(path), init)
      const doc = await response.json().catch(() => ({}))
      if (!response.ok || doc.ok === false) throw new Error(doc.error || 'HTTP ' + response.status)
      return doc
    }

    function api(path) {
      const relative = String(path).replace(/^\/+/, '')
      if (typeof document === 'undefined') return '/' + relative
      const url = new URL(relative, document.baseURI)
      return url.pathname + url.search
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

    const WORKBENCH_CSS = [
      '.mmx-root{--mmx-bg:var(--dsw-alias-bg-base);--mmx-surface:var(--dsw-alias-bg-layer-1);--mmx-surface-2:var(--dsw-alias-bg-layer-2);--mmx-border:var(--dsw-alias-border-l1);--mmx-text:var(--dsw-alias-label-primary);--mmx-muted:var(--dsw-alias-label-secondary);--mmx-caption:var(--dsw-alias-label-caption);--mmx-input:var(--dsw-alias-bg-module-platform);--mmx-hover:var(--dsw-alias-interactive-bg-hover);--mmx-c-cyan:#1fa9bd;--mmx-c-yellow:#c58a1a;--mmx-c-purple:#8b6ce8;--mmx-c-green:#2a9d63;--mmx-c-red:#d05252;position:relative;box-sizing:border-box;display:flex;flex-direction:column;width:100%;height:100%;overflow:auto;padding:24px 30px 30px;background:var(--mmx-bg);color:var(--mmx-text);font-family:var(--dsw-font-family,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif)}',
      '.mmx-root *{box-sizing:border-box}',
      '.mmx-header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding-bottom:14px;margin-bottom:16px;border-bottom:1px solid var(--mmx-border);flex-wrap:wrap}',
      '.mmx-brand{display:flex;align-items:center;gap:12px;min-width:0}',
      '.mmx-logo{display:flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:10px;background:linear-gradient(135deg,var(--mmx-c-cyan),var(--mmx-c-purple));color:#fff;flex:none;box-shadow:0 2px 8px color-mix(in srgb,var(--mmx-c-purple) 22%,transparent)}',
      '.mmx-brand h1{font-size:18px;line-height:24px;margin:0;font-weight:650;letter-spacing:.1px}',
      '.mmx-brand p{margin:2px 0 0;color:var(--mmx-muted);font-size:11px;line-height:16px}',
      '.mmx-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.mmx-badge{display:inline-flex;align-items:center;height:20px;padding:0 8px;border-radius:999px;border:1px solid var(--mmx-border);background:var(--mmx-surface);color:var(--mmx-muted);font-size:10px;line-height:18px;white-space:nowrap}',
      '.mmx-badge-accent{color:var(--mmx-c-cyan);border-color:color-mix(in srgb,var(--mmx-c-cyan) 35%,var(--mmx-border));background:color-mix(in srgb,var(--mmx-c-cyan) 8%,var(--mmx-surface))}',
      '.mmx-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end}',
      '.mmx-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:30px;padding:0 11px;border-radius:7px;border:1px solid var(--mmx-border);background:var(--mmx-surface);color:var(--mmx-text);font-size:12px;line-height:28px;cursor:pointer;white-space:nowrap}',
      '.mmx-btn:hover:not(:disabled){background:var(--mmx-hover)}.mmx-btn:disabled{opacity:.45;cursor:default}',
      '.mmx-btn-primary{border-color:transparent;background:var(--mmx-c-cyan);color:#fff}.mmx-btn-primary:hover:not(:disabled){filter:brightness(1.06);background:var(--mmx-c-cyan)}',
      '.mmx-btn-org{border-color:color-mix(in srgb,var(--mmx-c-purple) 42%,var(--mmx-border));color:var(--mmx-c-purple);background:color-mix(in srgb,var(--mmx-c-purple) 8%,var(--mmx-surface))}',
      '.mmx-overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:12px}',
      '.mmx-card{border:1px solid var(--mmx-border);border-radius:9px;background:var(--mmx-surface);padding:13px 14px;min-width:0;position:relative;overflow:hidden}',
      '.mmx-card:after{content:"";position:absolute;inset:0 0 auto 0;height:1px;background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--mmx-c-cyan) 35%,transparent),transparent)}',
      '.mmx-card-label{color:var(--mmx-caption);font-size:10px;line-height:14px;text-transform:uppercase;letter-spacing:.09em;margin-bottom:5px}',
      '.mmx-card-value{display:flex;align-items:baseline;gap:7px;font-size:24px;line-height:30px;font-weight:650;font-variant-numeric:tabular-nums}',
      '.mmx-card-value small{font-size:11px;font-weight:500;color:var(--mmx-muted)}',
      '.mmx-card-note{color:var(--mmx-muted);font-size:11px;line-height:16px;margin-top:5px}',
      '.mmx-meter{height:4px;border-radius:999px;background:var(--mmx-surface-2);overflow:hidden;margin-top:9px;display:flex;gap:2px}',
      '.mmx-meter i{display:block;height:100%;min-width:2px;border-radius:999px}',
      '.mmx-c-cyan{background:var(--mmx-c-cyan)}.mmx-c-yellow{background:var(--mmx-c-yellow)}.mmx-c-purple{background:var(--mmx-c-purple)}.mmx-c-green{background:var(--mmx-c-green)}.mmx-c-red{background:var(--mmx-c-red)}',
      '.mmx-ring-wrap{display:flex;align-items:center;gap:12px}',
      '.mmx-ring{width:54px;height:54px;border-radius:50%;background:conic-gradient(var(--mmx-c-cyan) 0 var(--mmx-pct),var(--mmx-surface-2) var(--mmx-pct) 100%);display:flex;align-items:center;justify-content:center;flex:none}',
      '.mmx-ring span{width:40px;height:40px;border-radius:50%;background:var(--mmx-surface);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:650;color:var(--mmx-text);font-variant-numeric:tabular-nums}',
      '.mmx-flow{border:1px solid var(--mmx-border);border-radius:9px;background:var(--mmx-surface);padding:13px 14px;margin-bottom:12px}',
      '.mmx-flow-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap}',
      '.mmx-flow-title{font-size:11px;text-transform:uppercase;letter-spacing:.09em;color:var(--mmx-caption)}',
      '.mmx-flow-note{font-size:10px;color:var(--mmx-caption)}',
      '.mmx-stages{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}',
      '.mmx-stage{min-width:0}',
      '.mmx-stage-label{display:flex;justify-content:space-between;gap:6px;font-size:10px;color:var(--mmx-muted);margin-bottom:5px}',
      '.mmx-stage-label b{color:var(--mmx-text);font-weight:600;font-variant-numeric:tabular-nums}',
      '.mmx-stage-track{height:5px;border-radius:999px;background:var(--mmx-surface-2);overflow:hidden}',
      '.mmx-stage-track i{display:block;height:100%;border-radius:999px;min-width:2px}',
      '.mmx-workbench{display:grid;grid-template-columns:250px minmax(0,1fr);border:1px solid var(--mmx-border);border-radius:11px;background:var(--mmx-surface);overflow:hidden;min-height:540px;height:min(700px,calc(100vh - 350px))}',
      '.mmx-rail{display:flex;flex-direction:column;min-width:0;border-right:1px solid var(--mmx-border);background:var(--mmx-surface-2)}',
      '.mmx-rail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 12px 8px;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mmx-caption)}',
      '.mmx-rail-new{height:24px;padding:0 8px;border-radius:6px;border:1px solid var(--mmx-border);background:var(--mmx-surface);color:var(--mmx-muted);font-size:11px;cursor:pointer}',
      '.mmx-rail-new:hover{color:var(--mmx-text);background:var(--mmx-hover)}',
      '.mmx-thread-list{display:flex;flex-direction:column;gap:2px;overflow:auto;padding:0 6px 8px;flex:1}',
      '.mmx-thread{display:flex;align-items:center;gap:7px;width:100%;padding:8px 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--mmx-text);text-align:left;cursor:pointer;min-width:0}',
      '.mmx-thread:hover{background:var(--mmx-hover)}.mmx-thread.on{border-color:color-mix(in srgb,var(--mmx-c-cyan) 35%,var(--mmx-border));background:color-mix(in srgb,var(--mmx-c-cyan) 7%,var(--mmx-surface))}',
      '.mmx-thread-main{min-width:0;flex:1}.mmx-thread-title{font-size:12px;line-height:17px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mmx-thread-meta{font-size:10px;line-height:14px;color:var(--mmx-caption);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mmx-thread-dot{width:6px;height:6px;border-radius:50%;background:var(--mmx-c-cyan);flex:none;visibility:hidden}.mmx-thread.on .mmx-thread-dot{visibility:visible}',
      '.mmx-rail-foot{margin-top:auto;padding:10px 12px;border-top:1px solid var(--mmx-border);color:var(--mmx-caption);font-size:10px;line-height:15px;display:flex;align-items:center;gap:6px}',
      '.mmx-chat{display:flex;flex-direction:column;min-width:0;min-height:0}',
      '.mmx-chat-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid var(--mmx-border);min-height:48px;flex-wrap:wrap}',
      '.mmx-chat-title{font-size:13px;line-height:18px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:52%}',
      '.mmx-chat-tools{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}',
      '.mmx-chat-body{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-height:0}',
      '.mmx-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;color:var(--mmx-muted);font-size:12px;text-align:center;padding:30px}',
      '.mmx-msg{max-width:86%;border:1px solid var(--mmx-border);border-radius:9px;padding:9px 11px;background:var(--mmx-surface);font-size:12px;line-height:19px;white-space:pre-wrap;overflow-wrap:anywhere}',
      '.mmx-msg.user{align-self:flex-end;background:color-mix(in srgb,var(--mmx-c-cyan) 8%,var(--mmx-surface));border-color:color-mix(in srgb,var(--mmx-c-cyan) 26%,var(--mmx-border))}',
      '.mmx-msg.assistant{align-self:flex-start}.mmx-msg-role{font-size:10px;line-height:14px;color:var(--mmx-caption);margin-bottom:3px}',
      '.mmx-msg code{font-family:var(--dsw-font-mono,Consolas,monospace);background:var(--mmx-surface-2);padding:1px 4px;border-radius:4px}',
      '.mmx-msg pre{margin:6px 0 0;padding:8px;border-radius:7px;background:var(--mmx-surface-2);overflow:auto;font-family:var(--dsw-font-mono,Consolas,monospace);font-size:11px;line-height:16px}',
      '.mmx-tool-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:7px}',
      '.mmx-chip{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border-radius:999px;font-size:10px;line-height:18px;background:var(--mmx-surface-2);color:var(--mmx-muted);border:1px solid var(--mmx-border)}',
      '.mmx-chip.ok{color:var(--mmx-c-green);border-color:color-mix(in srgb,var(--mmx-c-green) 30%,var(--mmx-border))}',
      '.mmx-chip.err{color:var(--mmx-c-red);border-color:color-mix(in srgb,var(--mmx-c-red) 30%,var(--mmx-border))}',
      '.mmx-typing{display:inline-flex;align-items:center;gap:4px;color:var(--mmx-caption);font-size:11px}.mmx-typing i{width:4px;height:4px;border-radius:50%;background:var(--mmx-c-cyan);animation:mmx-pulse 1s infinite}.mmx-typing i:nth-child(2){animation-delay:.15s}.mmx-typing i:nth-child(3){animation-delay:.3s}',
      '@keyframes mmx-pulse{0%,80%,100%{opacity:.25}40%{opacity:1}}',
      '.mmx-composer{border-top:1px solid var(--mmx-border);padding:10px 14px 8px;background:var(--mmx-surface)}',
      '.mmx-composer textarea{width:100%;min-height:44px;max-height:130px;resize:vertical;border:1px solid var(--mmx-border);border-radius:8px;background:var(--mmx-bg);color:var(--mmx-text);padding:8px 10px;font:inherit;font-size:12px;line-height:18px;outline:none}',
      '.mmx-composer textarea:focus{border-color:color-mix(in srgb,var(--mmx-c-cyan) 45%,var(--mmx-border))}',
      '.mmx-composer-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:7px}',
      '.mmx-composer-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:6px;color:var(--mmx-caption);font-size:10px;line-height:14px;flex-wrap:wrap}',
      '.mmx-file{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 8px;border-radius:6px;background:var(--mmx-surface-2);border:1px solid var(--mmx-border);color:var(--mmx-muted);font-size:10px;max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mmx-drawer{position:fixed;top:0;right:0;bottom:0;width:380px;max-width:94vw;background:var(--mmx-surface);border-left:1px solid var(--mmx-border);box-shadow:-10px 0 30px rgba(0,0,0,.18);z-index:80;display:flex;flex-direction:column}',
      '.mmx-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px;border-bottom:1px solid var(--mmx-border)}',
      '.mmx-drawer-title{font-size:13px;font-weight:600}.mmx-drawer-body{overflow:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px}',
      '.mmx-drawer-close{width:26px;height:26px;border:0;border-radius:6px;background:transparent;color:var(--mmx-muted);cursor:pointer;font-size:16px}.mmx-drawer-close:hover{background:var(--mmx-hover);color:var(--mmx-text)}',
      '.mmx-field{display:flex;flex-direction:column;gap:4px}.mmx-field label{font-size:11px;color:var(--mmx-muted)}',
      '.mmx-field input,.mmx-field select{height:30px;border:1px solid var(--mmx-border);border-radius:7px;background:var(--mmx-bg);color:var(--mmx-text);padding:0 8px;font:inherit;font-size:12px}',
      '.mmx-section{border:1px solid var(--mmx-border);border-radius:8px;padding:10px;background:var(--mmx-surface-2)}',
      '.mmx-section-title{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mmx-caption);margin-bottom:6px}',
      '.mmx-hint{color:var(--mmx-muted);font-size:11px;line-height:16px}',
      '.mmx-about-hint{color:var(--mmx-muted);font-size:10px;line-height:15px}',
      '.mmx-kv{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;line-height:20px}',
      '.mmx-kv b{font-variant-numeric:tabular-nums}.mmx-kv .mmx-c-cyan-text{color:var(--mmx-c-cyan)}.mmx-kv .mmx-c-yellow-text{color:var(--mmx-c-yellow)}.mmx-kv .mmx-c-purple-text{color:var(--mmx-c-purple)}.mmx-kv .mmx-c-green-text{color:var(--mmx-c-green)}',
      '.mmx-list{display:flex;flex-direction:column;gap:5px;max-height:260px;overflow:auto}',
      '.mmx-list-item{border-bottom:1px solid var(--mmx-border);padding:5px 0;font-size:11px;line-height:16px;color:var(--mmx-muted)}.mmx-list-item:last-child{border-bottom:0}',
      '.mmx-modal-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:90;display:flex;align-items:center;justify-content:center;padding:20px}',
      '.mmx-modal{width:min(420px,100%);border:1px solid var(--mmx-border);border-radius:10px;background:var(--mmx-surface);padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 12px 40px rgba(0,0,0,.25)}',
      '.mmx-modal h3{margin:0;font-size:14px}.mmx-modal p{margin:0;font-size:12px;line-height:18px;color:var(--mmx-muted)}',
      '.mmx-modal input{height:30px;border:1px solid var(--mmx-border);border-radius:7px;background:var(--mmx-bg);color:var(--mmx-text);padding:0 8px;font:inherit;font-size:12px}',
      '.mmx-row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.mmx-right{margin-left:auto}',
      '.mmx-notice{padding:7px 10px;border-radius:7px;border:1px solid var(--mmx-border);background:var(--mmx-surface-2);color:var(--mmx-muted);font-size:11px;line-height:16px}',
      '.mmx-notice.err{color:var(--mmx-c-red);border-color:color-mix(in srgb,var(--mmx-c-red) 30%,var(--mmx-border))}',
      '@media (max-width:1000px){.mmx-overview{grid-template-columns:repeat(2,minmax(0,1fr))}.mmx-workbench{grid-template-columns:220px minmax(0,1fr)}}',
      '@media (max-width:760px){.mmx-root{padding:16px}.mmx-workbench{grid-template-columns:1fr;height:auto;min-height:560px}.mmx-rail{max-height:180px;border-right:0;border-bottom:1px solid var(--mmx-border)}.mmx-thread-list{flex-direction:column}.mmx-overview{grid-template-columns:1fr}.mmx-stages{grid-template-columns:repeat(3,minmax(0,1fr))}.mmx-actions{justify-content:flex-start}.mmx-chat-body{padding:12px}.mmx-msg{max-width:94%}}',
      '.mmx-layout{display:flex;align-items:flex-start;gap:16px;width:100%}',
      '.mmx-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:0}',
      '.mmx-assistant{width:380px;flex:0 0 380px;display:flex;flex-direction:column;min-height:560px;height:min(720px,calc(100vh - 280px));position:sticky;top:0;border:1px solid var(--mmx-border);border-radius:11px;background:var(--mmx-surface);overflow:hidden}',
      '.mmx-side-title-wrap{min-width:0;display:flex;flex-direction:column;gap:2px}',
      '.mmx-side-sub{font-size:10px;line-height:14px;color:var(--mmx-caption);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:240px}',
      '.mmx-thread-picker{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--mmx-border);background:var(--mmx-surface-2)}',
      '.mmx-thread-picker select{flex:1;min-width:0;height:28px;border:1px solid var(--mmx-border);border-radius:6px;background:var(--mmx-surface);color:var(--mmx-text);padding:0 6px;font:inherit;font-size:11px}',
      '.mmx-thread-picker .mmx-btn{height:28px;padding:0 8px}',
      '.mmx-assistant .mmx-chat-body{padding:12px}',
      '.mmx-assistant .mmx-msg{max-width:96%}',
      '.mmx-assistant .mmx-composer{padding:9px 10px 7px}',
      '.mmx-memory-panel{border:1px solid var(--mmx-border);border-radius:11px;background:var(--mmx-surface);overflow:hidden;margin-top:12px;display:flex;flex-direction:column}',
      '.mmx-panel-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:13px 14px;border-bottom:1px solid var(--mmx-border)}',
      '.mmx-panel-title{font-size:13px;font-weight:650}.mmx-panel-sub{font-size:11px;line-height:16px;color:var(--mmx-muted);margin-top:2px}',
      '.mmx-panel-count{font-size:12px;color:var(--mmx-c-cyan);font-variant-numeric:tabular-nums}',
      '.mmx-memory-toolbar{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid var(--mmx-border);flex-wrap:wrap}',
      '.mmx-memory-project{height:30px;max-width:180px;border:1px solid var(--mmx-border);border-radius:7px;background:var(--mmx-bg);color:var(--mmx-text);padding:0 7px;font:inherit;font-size:11px}',
      '.mmx-memory-search{flex:1 1 220px;height:30px;border:1px solid var(--mmx-border);border-radius:7px;background:var(--mmx-bg);color:var(--mmx-text);padding:0 9px;font:inherit;font-size:12px;outline:none}',
      '.mmx-memory-search:focus{border-color:color-mix(in srgb,var(--mmx-c-cyan) 45%,var(--mmx-border))}',
      '.mmx-filter-bar{display:flex;align-items:center;gap:4px;flex-wrap:wrap}',
      '.mmx-filter{height:26px;padding:0 8px;border:1px solid var(--mmx-border);border-radius:999px;background:transparent;color:var(--mmx-muted);font-size:11px;cursor:pointer}',
      '.mmx-filter.on{color:var(--mmx-c-cyan);border-color:color-mix(in srgb,var(--mmx-c-cyan) 38%,var(--mmx-border));background:color-mix(in srgb,var(--mmx-c-cyan) 8%,transparent)}',
      '.mmx-memory-list{display:flex;flex-direction:column;max-height:min(430px,calc(100vh - 500px));overflow:auto}',
      '.mmx-memory-group{display:flex;flex-direction:column}',
      '.mmx-memory-group-head{display:flex;align-items:center;gap:7px;padding:6px 14px;background:var(--mmx-surface-2);border-top:1px solid var(--mmx-border);border-bottom:1px solid var(--mmx-border);font-size:11px;color:var(--mmx-muted)}',
      '.mmx-memory-group-head b{color:var(--mmx-text);font-weight:600}',
      '.mmx-memory-group-head .mmx-btn{height:22px;padding:0 7px;font-size:10px;margin-left:auto}',
      '.mmx-memory-row{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:11px 14px;border-bottom:1px solid var(--mmx-border)}',
      '.mmx-memory-row:last-child{border-bottom:0}.mmx-memory-row:hover{background:var(--mmx-hover)}',
      '.mmx-memory-main{min-width:0;flex:1}.mmx-memory-text{font-size:12px;line-height:18px;color:var(--mmx-text);white-space:pre-wrap;overflow-wrap:anywhere}',
      '.mmx-memory-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:5px}',
      '.mmx-memory-actions{display:flex;align-items:center;gap:5px;flex:none;flex-wrap:wrap;justify-content:flex-end}',
      '.mmx-memory-actions .mmx-btn{height:26px;padding:0 8px;font-size:11px}',
      '.mmx-file-grid{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
      '.mmx-file-grid .mmx-btn{height:26px;padding:0 8px;font-size:11px}',
      '.mmx-panel-foot{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 14px;border-top:1px solid var(--mmx-border);color:var(--mmx-caption);font-size:10px}',
      '.mmx-reference-preview{padding:10px 14px;border-top:1px solid var(--mmx-border);background:var(--mmx-surface-2)}',
      '.mmx-reference-preview pre{max-height:320px;overflow:auto;white-space:pre-wrap;word-break:break-word;font-size:11px;line-height:17px;margin:6px 0 0;color:var(--mmx-text)}',
      '@media (max-width:1100px){.mmx-layout{flex-direction:column}.mmx-assistant{width:100%;flex-basis:auto;height:560px;position:static}}',
      '@media (max-width:760px){.mmx-memory-toolbar{align-items:stretch}.mmx-memory-search{flex-basis:100%}.mmx-memory-row{flex-direction:column}.mmx-memory-actions{justify-content:flex-start}}',
    ].join('\n')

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
      const [refPreview, setRefPreview] = useState(null)
      const budget = status?.budget || 1
      const used = status?.globalChars ?? status?.chars ?? 0
      const referenceDocs = status?.referenceDocs || []
      const usedRatio = used / Math.max(1, budget)
      const budgetTone = usedRatio > 0.95 ? 'bad' : usedRatio > 0.8 ? 'warn' : ''

      const needle = query.trim().toLowerCase()
      const visible = entries.filter((entry) => {
        if (filter !== 'all' && entry.status !== filter) return false
        if (needle && !String(entry.text || '').toLowerCase().includes(needle)) return false
        return true
      })
      const candidates = entries.filter((entry) => entry.status === 'candidate')
      const selected = selectedId ? entries.find((entry) => entry.id === selectedId) || null : null

      const previewReference = async (name) => {
        try {
          const doc = await call('/api/memory-metabolism/reference?name=' + encodeURIComponent(name))
          setRefPreview({ name, content: doc.content || '' })
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        }
      }
      const sizeLabel = (bytes) => {
        const value = Number(bytes) || 0
        if (value < 1024) return value + ' B'
        if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB'
        return (value / 1024 / 1024).toFixed(1) + ' MB'
      }

      const load = async () => {
        setLoading(true)
        try {
          const state = await call('/api/memory-metabolism/status')
          const list = await call('/api/memory-metabolism/entries')
          const traceDoc = await call('/api/memory-metabolism/trace')
          setStatus(state)
          setSettings({ ...(state.config || {}) })
          setEntries(list.entries || [])
          setTrace(traceDoc.trace || [])
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        } finally {
          setLoading(false)
        }
      }
      useEffect(() => { void load() }, [])

      const saveNew = async () => {
        setBusy('save')
        try {
          await call('/api/memory-metabolism/write', { content: draft.content, scope: draft.scope, section: draft.section, project: draft.project })
          setDraft({ content: '', scope: 'project', section: '', project: '' })
          setFormOpen(false)
          await load()
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        } finally {
          setBusy('')
        }
      }
      const saveEdit = async () => {
        if (!editing) return
        setBusy('edit')
        try {
          await call('/api/memory-metabolism/update', { id: editing.id, text: editText, section: editSection })
          setEditing(null)
          await load()
        } catch (error) {
          setNotice({ kind: 'err', text: String(error.message || error) })
        } finally {
          setBusy('')
        }
      }
      const feedback = async (id, signal) => {
        setBusy('feedback')
        try { await call('/api/memory-metabolism/feedback', { id, signal }); await load() }
        catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }
      const archive = async (id) => {
        if (!id || !window.confirm(t('wbArchiveConfirm') || 'Archive this memory?')) return
        setBusy('archive')
        try { await call('/api/memory-metabolism/archive', { id }); await load() }
        catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }
      const approve = async (id) => {
        setBusy('approve')
        try { await call('/api/memory-metabolism/approve', { id }); await load() }
        catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }
      const saveSettings = async () => {
        setBusy('settings')
        try { await call('/api/memory-metabolism/config', { ...settings }); await load() }
        catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }
      const runImport = async (dryRun) => {
        setBusy('import')
        try {
          const doc = await call('/api/memory-metabolism/import', { dryRun, cwd: importCwd || undefined })
          setImportReport(doc.report || doc)
          await load()
        } catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }
      const runConsolidation = async () => {
        setBusy('consolidate')
        try { setDupReport(await call('/api/memory-metabolism/consolidate', {})) }
        catch (error) { setNotice({ kind: 'err', text: String(error.message || error) }) }
        finally { setBusy('') }
      }

      const entryCard = (entry) => h('div', {
        key: entry.id, className: 'mm-entry' + (selectedId === entry.id ? ' on' : ''), onClick: () => setSelectedId(entry.id),
      },
        h('div', { className: 'mm-entry-top' }, h('div', { className: 'mm-entry-text' }, entry.text), h(Pill, { status: entry.status, text: statusLabel(t, entry.status) })),
        h('div', { className: 'mm-entry-meta' },
          h('span', null, scopeLabel(t, entry)),
          h('span', null, entry.section), h('span', null, typeLabel(t, entry.type)),
          entry.status === 'candidate' ? h('span', null, t('wbStability') + ' ' + (Number(entry.stability) || 3)) : null,
          entry.rehearsals ? h('span', null, t('wbRehearsals') + ' ' + entry.rehearsals) : null,
          entry.mergeCount ? h('span', null, t('wbMerged') + ' ' + entry.mergeCount) : null,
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
            h('div', { className: 'mm-hint', style: { marginTop: 6 } }, t('dataDir') + ': ' + (status?.dataDir || '—')),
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
            h('div', { className: 'mm-metric' }, h('div', { className: 'mm-metric-label' }, t('wbInjected')), h('div', { className: 'mm-metric-value' }, pct(usedRatio) + '%'), h('div', { className: 'mm-metric-note' }, t('wbInjectedNote') + ' · ' + used + ' / ' + budget)),
          ),
          h('div', { className: 'mm-budget' }, h(Bar, { value: usedRatio, tone: budgetTone }), h('div', { className: 'mm-hint' }, t('injectHint'))),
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
          h('button', { className: 'mm-tab' + (tab === 'reference' ? ' on' : ''), onClick: () => setTab('reference') }, t('wbReferences') + ' (' + referenceDocs.length + ')'),
          h('button', { className: 'mm-tab' + (tab === 'settings' ? ' on' : ''), onClick: () => setTab('settings') }, t('tabSettings')),
          h('button', { className: 'mm-tab' + (tab === 'about' ? ' on' : ''), onClick: () => setTab('about') }, t('tabAbout')),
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
        tab === 'reference' ? h('div', null,
          h('div', { className: 'mm-hint', style: { marginBottom: 8 } }, t('wbReferencesHint')),
          referenceDocs.length === 0
            ? h('div', { className: 'mm-empty' }, t('wbNoReferences'))
            : h('div', { className: 'mm-list' }, referenceDocs.map((doc) => h('div', { key: doc.name, className: 'mm-entry' },
              h('div', { className: 'mm-entry-top' }, h('div', { className: 'mm-entry-text' }, doc.name), h('span', { className: 'mm-pill' }, sizeLabel(doc.size))),
              h('div', { className: 'mm-entry-meta' }, h('span', null, doc.updated ? shortDate(doc.updated) : '—')),
              h('div', { className: 'mm-entry-actions' },
                h('button', { className: 'mm-mini', onClick: () => void previewReference(doc.name) }, t('wbReferencePreview')))))),
          refPreview ? h('div', { className: 'mm-detail mm-detail-side' },
            h('div', { className: 'mm-row', style: { justifyContent: 'space-between' } },
              h('b', null, refPreview.name),
              h('button', { className: 'mm-mini', onClick: () => setRefPreview(null) }, t('wbReferenceClose'))),
            h('div', { className: 'mm-detail-text' }, refPreview.content)) : null,
        ) : null,
        tab === 'settings' ? h('div', null,
          h('div', { className: 'mm-settings' },
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('writeThreshold')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.writeThreshold ?? '', onChange: (event) => setSettings({ ...settings, writeThreshold: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('candidateThreshold')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.candidateThreshold ?? '', onChange: (event) => setSettings({ ...settings, candidateThreshold: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, 'mergeSimilarity'), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.mergeSimilarity ?? '', onChange: (event) => setSettings({ ...settings, mergeSimilarity: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, 'consolidateStability'), h('input', { className: 'mm-input', type: 'number', min: '1', step: '1', value: settings.consolidateStability ?? '', onChange: (event) => setSettings({ ...settings, consolidateStability: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('maxInjectionChars')), h('input', { className: 'mm-input', type: 'number', min: '500', step: '100', value: settings.maxInjectionChars ?? '', onChange: (event) => setSettings({ ...settings, maxInjectionChars: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('retrieveTopK')), h('input', { className: 'mm-input', type: 'number', min: '1', step: '1', value: settings.retrieveTopK ?? '', onChange: (event) => setSettings({ ...settings, retrieveTopK: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('staleDays')), h('input', { className: 'mm-input', type: 'number', min: '1', step: '1', value: settings.staleDays ?? '', onChange: (event) => setSettings({ ...settings, staleDays: Number(event.target.value) }) })),
            h('label', { className: 'mm-field' }, h('span', { className: 'mm-label' }, t('archiveRetrievability')), h('input', { className: 'mm-input', type: 'number', step: '0.01', min: '0', max: '1', value: settings.archiveRetrievability ?? '', onChange: (event) => setSettings({ ...settings, archiveRetrievability: Number(event.target.value) }) })),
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
        tab === 'about' ? h('div', { className: 'mm-about' },
          h('div', { className: 'mm-about-head' },
            h('div', null,
              h('div', { className: 'mm-about-name' }, 'dsh-memory-metabolism'),
              h('div', { className: 'mm-about-sub' }, t('aboutTagline')),
              h('div', { className: 'mm-about-sub' }, t('aboutVersion') + ' ' + (status?.version || '—') + ' · ' + t('aboutLicense') + ' MIT'))),
          h('div', { className: 'mm-about-links' },
            h('span', null, t('aboutRepo')),
            h('a', { href: REPO_URL, target: '_blank', rel: 'noreferrer noopener' }, 'github.com/Venpor/dsh-memory-metabolism'),
            h('span', null, t('aboutNpm')),
            h('a', { href: NPM_URL, target: '_blank', rel: 'noreferrer noopener' }, 'npmjs.com/package/dsh-memory-metabolism'),
            h('span', null, t('aboutLicense')),
            h('a', { href: REPO_URL + '/blob/main/LICENSE', target: '_blank', rel: 'noreferrer noopener' }, 'MIT')),
          h('div', { className: 'mm-row', style: { justifyContent: 'space-between', alignItems: 'center', gap: '10px' } },
            h('div', { className: 'mm-about-hint', style: { maxWidth: '520px' } }, t('aboutStarHint')),
            h('a', { className: 'mm-about-star', href: REPO_URL, target: '_blank', rel: 'noreferrer noopener' }, '★ ' + t('aboutStar'))),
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

    function MemorySidebarIcon(props) {
      const size = props && typeof props.size === 'number' ? props.size : 16
      return h('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', style: { flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' } },
        h('path', { d: 'M9.5 4.5a3.5 3.5 0 0 0-3.5 3.5v1.2a3 3 0 0 0-1.6 5.4V16a3.5 3.5 0 0 0 3.5 3.5h1.2a3 3 0 0 0 5.8 0h1.2a3.5 3.5 0 0 0 3.5-3.5v-1.4a3 3 0 0 0-1.6-5.4V8a3.5 3.5 0 0 0-3.5-3.5h-1.2a3 3 0 0 0-5.8 0Z' }),
        h('path', { d: 'M9 9h.01M15 9h.01M9.5 14c.8.8 1.7 1.2 2.5 1.2s1.7-.4 2.5-1.2' }),
      )
    }

    function renderRichText(text) {
      const fence = String.fromCharCode(96).repeat(3)
      const parts = String(text || '').split(fence)
      return parts.map((part, index) => index % 2 === 1
        ? h('pre', { key: index }, h('code', null, part.replace(/^\w+\n/, '')))
        : h('span', { key: index }, part))
    }

    function toolLabel(t, name) {
      const map = { memory_search: 'wbToolSearch', memory_read: 'wbToolRead', memory_status: 'wbToolStatus', memory_consolidate: 'wbToolConsolidate', memory_apply: 'wbToolApply', reference_read: 'wbToolReference' }
      return t(map[name] || name)
    }

    function MemoryChatMessage({ message, t }) {
      const tools = Array.isArray(message.tools) ? message.tools : []
      const isAssistant = message.role !== 'user'
      return h('div', { className: 'mmx-msg ' + (isAssistant ? 'assistant' : 'user') },
        h('div', { className: 'mmx-msg-role' }, isAssistant ? t('wbAssistant') : t('wbYou')),
        h('div', null, renderRichText(message.text || (isAssistant && message.error ? message.error : ''))),
        tools.length ? h('div', { className: 'mmx-tool-chips' }, tools.map((tool, index) => h('span', { key: index, className: 'mmx-chip ' + (tool.ok ? 'ok' : 'err'), title: tool.summary || '' }, toolLabel(t, tool.name)))) : null,
      )
    }

    function MemoryWorkbench(props) {
      const t = typeof props?.t === 'function' ? props.t : (key) => DICT.zh[key] ?? key
      const tx = (key, vars) => interpolate(t(key), vars || {})
      const [status, setStatus] = useState(null)
      const [threads, setThreads] = useState([])
      const [thread, setThread] = useState(null)
      const [activeId, setActiveId] = useState('')
      const [messages, setMessages] = useState([])
      const [loading, setLoading] = useState(true)
      const [streaming, setStreaming] = useState(false)
      const [input, setInput] = useState('')
      const [doc, setDoc] = useState(null)
      const [models, setModels] = useState([])
      const [settings, setSettings] = useState({})
      const [drawer, setDrawer] = useState('')
      const [notice, setNotice] = useState(null)
      const [modal, setModal] = useState(null)
      const [orgReport, setOrgReport] = useState(null)
      const [orgBusy, setOrgBusy] = useState(false)
      const [memEntries, setMemEntries] = useState([])
      const [memQuery, setMemQuery] = useState('')
      const [memFilter, setMemFilter] = useState('all')
      const [memBusy, setMemBusy] = useState(false)
      const [openStatus, setOpenStatus] = useState(null)
      const [refPreview, setRefPreview] = useState(null)
      const [sideOpen, setSideOpen] = useState(true)
      const [diagnostics, setDiagnostics] = useState(null)
      const [diagBusy, setDiagBusy] = useState(false)
      const abortRef = useRef(null)
      const bodyRef = useRef(null)
      const activeRef = useRef('')
      const streamingRef = useRef(false)

      useEffect(() => { streamingRef.current = streaming }, [streaming])

      const loadAll = useCallback(async () => {
        setLoading(true)
        try {
          const state = await call('/api/memory-metabolism/status')
          const list = await call('/api/memory-metabolism/chat/threads')
          const modelDoc = await call('/api/memory-metabolism/chat/models').catch(() => ({ providers: [] }))
          const entriesDoc = await call('/api/memory-metabolism/entries').catch(() => ({ entries: [] }))
          setStatus(state)
          setSettings({ ...(state.config || {}) })
          setModels(modelDoc.providers || [])
          setMemEntries(entriesDoc.entries || [])
          const items = list.threads || []
          setThreads(items)
          const nextId = activeRef.current || items[0]?.id || ''
          if (nextId) {
            const detail = await call('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(nextId))
            activeRef.current = nextId
            setActiveId(nextId)
            setThread(detail.thread)
            setMessages(detail.thread.messages || [])
          } else {
            const created = await call('/api/memory-metabolism/chat/threads', { project: state.lastProject })
            activeRef.current = created.thread.id
            setThreads([created.thread])
            setActiveId(created.thread.id)
            setThread(created.thread)
            setMessages([])
          }
          setNotice(null)
        } catch (error) {
          setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) })
        } finally {
          setLoading(false)
        }
      }, [])

      useEffect(() => { void loadAll() }, [loadAll])

      const refreshMemories = async () => {
        const state = await call('/api/memory-metabolism/status')
        const entriesDoc = await call('/api/memory-metabolism/entries').catch(() => ({ entries: [] }))
        setStatus(state)
        setSettings({ ...(state.config || {}) })
        setMemEntries(entriesDoc.entries || [])
      }

      const previewReference = async (name) => {
        try {
          const doc = await call('/api/memory-metabolism/reference?name=' + encodeURIComponent(name))
          setRefPreview({ name, content: doc.content || '' })
        } catch (error) {
          setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) })
        }
      }

      const openEntry = async (kind, project) => {
        setOpenStatus({ kind: 'busy', text: t('wbOpening') })
        try {
          const result = await call('/api/memory-metabolism/open', { kind, project: project || status?.lastProject, name: kind === 'reference' ? project : undefined })
          setOpenStatus({ kind: 'ok', text: tx('wbOpened', { path: result.path || '' }) })
          setNotice({ kind: 'ok', text: tx('wbOpened', { path: result.path || '' }) })
        } catch (error) {
          setOpenStatus({ kind: 'err', text: tx('wbOpenFailed', { error: error.message }) })
          setNotice({ kind: 'err', text: tx('wbOpenFailed', { error: error.message }) })
        }
      }

      const openDiagnostics = async () => {
        setDrawer('diagnostics')
        setDiagBusy(true)
        try {
          const project = status?.lastProject || ''
          const doc = await call('/api/memory-metabolism/diagnostics' + (project ? '?project=' + encodeURIComponent(project) : ''))
          setDiagnostics(doc)
        } catch (error) {
          setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) })
        } finally { setDiagBusy(false) }
      }

      const copyPath = async (kind) => {
        const path = status?.paths?.[kind]?.path
        if (!path) return
        try {
          await navigator.clipboard.writeText(path)
          setOpenStatus({ kind: 'ok', text: t('wbPathCopied') })
          setNotice({ kind: 'ok', text: t('wbPathCopied') })
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
      }

      const reclassifyMemory = async (entry) => {
        if (!entry || memBusy) return
        const target = entry.scope === 'global' ? 'project' : 'global'
        const project = target === 'project' ? (entry.scope === 'project' ? entry.key : status?.lastProject) : undefined
        setMemBusy(true)
        try {
          await call('/api/memory-metabolism/reclassify', { id: entry.id, scope: target, project })
          await refreshMemories()
          setNotice({ kind: 'ok', text: t('wbMoved') })
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setMemBusy(false) }
      }

      const archiveMemory = async (id) => {
        if (!id || !window.confirm(t('wbArchiveConfirm'))) return
        setMemBusy(true)
        try {
          await call('/api/memory-metabolism/archive', { id })
          await refreshMemories()
          setNotice({ kind: 'ok', text: t('wbArchive') })
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setMemBusy(false) }
      }

      const feedbackMemory = async (id) => {
        setMemBusy(true)
        try {
          await call('/api/memory-metabolism/feedback', { id, signal: 'useful' })
          await refreshMemories()
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setMemBusy(false) }
      }

      const approveMemory = async (id) => {
        setMemBusy(true)
        try {
          await call('/api/memory-metabolism/approve', { id })
          await refreshMemories()
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setMemBusy(false) }
      }

      useEffect(() => {
        if (!bodyRef.current) return
        bodyRef.current.scrollTop = bodyRef.current.scrollHeight
      }, [messages])

      useEffect(() => () => { try { abortRef.current?.abort() } catch { /* noop */ } }, [])

      const selectThread = async (id) => {
        if (!id || id === activeId) return
        if (streamingRef.current) await stop()
        try {
          const detail = await call('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(id))
          activeRef.current = id
          setActiveId(id)
          setThread(detail.thread)
          setMessages(detail.thread.messages || [])
          setNotice(null)
        } catch (error) {
          setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) })
        }
      }

      const createThread = async (title) => {
        const created = await call('/api/memory-metabolism/chat/threads', { title, project: status?.lastProject })
        activeRef.current = created.thread.id
        setThreads((prev) => [created.thread, ...prev])
        setActiveId(created.thread.id)
        setThread(created.thread)
        setMessages([])
        setNotice(null)
        return created.thread
      }

      const stop = async () => {
        try { abortRef.current?.abort() } catch { /* noop */ }
        try { if (activeRef.current) await call('/api/memory-metabolism/chat/stop?id=' + encodeURIComponent(activeRef.current), {}) } catch { /* noop */ }
        setStreaming(false)
        setNotice({ kind: 'ok', text: t('wbStopped') })
      }

      const send = async () => {
        const text = input.trim()
        const document = doc?.text || ''
        if (streamingRef.current || (!text && !document) || !activeRef.current) return
        const placeholder = { id: 'stream-' + Date.now(), role: 'assistant', text: '', tools: [] }
        setMessages((prev) => [...prev, { role: 'user', text: text || tx('wbAttached', { name: doc?.name || 'document' }), attachment: doc ? { name: doc.name, chars: doc.text.length } : undefined }, placeholder])
        setStreaming(true)
        setNotice(null)
        setInput('')
        const attached = doc
        setDoc(null)
        const controller = new AbortController()
        abortRef.current = controller
        try {
          const response = await fetch(api('/api/memory-metabolism/chat/message?id=' + encodeURIComponent(activeRef.current)), {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-memory-metabolism': '1', 'cache-control': 'no-cache' },
            body: JSON.stringify({ text, document: document || undefined, name: attached?.name }),
            signal: controller.signal,
          })
          if (!response.ok) {
            const body = await response.json().catch(() => ({}))
            throw new Error(body.error || 'HTTP ' + response.status)
          }
          if (!response.body) throw new Error('streaming response is unavailable')
          const reader = response.body.getReader()
          const decoder = new TextDecoder()
          let buffer = ''
          let done = false
          while (!done) {
            const read = await reader.read()
            if (read.done) break
            buffer += decoder.decode(read.value, { stream: true })
            let index = buffer.indexOf('\n\n')
            while (index >= 0) {
              const block = buffer.slice(0, index)
              buffer = buffer.slice(index + 2)
              const data = block.split('\n').filter((line) => line.startsWith('data:')).map((line) => line.slice(5).trim()).join('\n')
              if (data) {
                let event
                try { event = JSON.parse(data) } catch { event = null }
                if (event) {
                  if (event.type === 'delta' && event.text) {
                    setMessages((prev) => prev.map((message) => message.id === placeholder.id ? { ...message, text: (message.text || '') + event.text } : message))
                  } else if (event.type === 'tool-start') {
                    setMessages((prev) => prev.map((message) => message.id === placeholder.id ? { ...message, tools: [...(message.tools || []), { name: event.name, ok: true, summary: t('wbThinking') }] } : message))
                  } else if (event.type === 'tool-end') {
                    setMessages((prev) => prev.map((message) => {
                      if (message.id !== placeholder.id) return message
                      const tools = [...(message.tools || [])]
                      for (let i = tools.length - 1; i >= 0; i--) {
                        if (tools[i].name === event.name) { tools[i] = { name: event.name, ok: event.ok !== false, summary: event.summary || '' }; break }
                      }
                      return { ...message, tools }
                    }))
                  } else if (event.type === 'assistant-done' && event.message) {
                    setMessages((prev) => prev.map((message) => message.id === placeholder.id ? event.message : message))
                  } else if (event.type === 'thread' && event.thread) {
                    setThread((prev) => prev ? { ...prev, title: event.thread.title, project: event.thread.project } : prev)
                    setThreads((prev) => prev.map((item) => item.id === event.thread.id ? { ...item, title: event.thread.title, updatedAt: event.thread.updatedAt } : item))
                  } else if (event.type === 'error' && event.message) {
                    setNotice({ kind: 'err', text: tx('wbError', { error: event.message }) })
                  } else if (event.type === 'done') {
                    done = true
                  }
                }
              }
              index = buffer.indexOf('\n\n')
            }
          }
        } catch (error) {
          if (error?.name !== 'AbortError') setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) })
        } finally {
          abortRef.current = null
          setStreaming(false)
          try {
            const detail = await call('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(activeRef.current))
            setThread(detail.thread)
            setMessages(detail.thread.messages || [])
            const list = await call('/api/memory-metabolism/chat/threads')
            setThreads(list.threads || [])
            const state = await call('/api/memory-metabolism/status')
            setStatus(state)
          } catch { /* best effort */ }
        }
      }

      const openThreadMenu = (item) => setModal({ kind: 'actions', id: item.id, title: item.title })
      const renameThread = async () => {
        if (modal?.kind !== 'rename') return
        try {
          await request('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(modal.id), 'PATCH', { title: modal.value })
          const list = await call('/api/memory-metabolism/chat/threads')
          setThreads(list.threads || [])
          setThread((prev) => prev && prev.id === modal.id ? { ...prev, title: modal.value } : prev)
          setModal(null)
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
      }
      const deleteThread = async () => {
        if (modal?.kind !== 'delete') return
        const deleted = modal.id
        try {
          await request('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(deleted), 'DELETE')
          setModal(null)
          const remaining = threads.filter((item) => item.id !== deleted)
          setThreads(remaining)
          if (remaining[0]) {
            const detail = await call('/api/memory-metabolism/chat/thread?id=' + encodeURIComponent(remaining[0].id))
            activeRef.current = remaining[0].id
            setActiveId(remaining[0].id)
            setThread(detail.thread)
            setMessages(detail.thread.messages || [])
          } else {
            await createThread()
          }
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
      }
      const forkThread = async (item) => {
        try {
          const result = await call('/api/memory-metabolism/chat/fork?id=' + encodeURIComponent(item.id), {})
          await loadAll()
          await selectThread(result.thread.id)
          setModal(null)
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
      }

      const openOrganizer = async () => {
        setDrawer('organizer')
        setOrgBusy(true)
        try { setOrgReport(await call('/api/memory-metabolism/consolidate', {})) }
        catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setOrgBusy(false) }
      }
      const scanOrganizer = async () => {
        setOrgBusy(true)
        try { setOrgReport(await call('/api/memory-metabolism/consolidate', {})) }
        catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
        finally { setOrgBusy(false) }
      }
      const askOrganizer = async () => {
        const created = await createThread(t('wbOrganizer'))
        setDrawer('')
        setInput('扫描当前项目的候选、近似重复和淡忘条目，先给整理方案；确认后按 memory_apply 执行。')
        setThread(created)
      }

      const saveSettings = async () => {
        try {
          await call('/api/memory-metabolism/config', {
            assistantModel: settings.assistantModel || '',
            chatHistoryChars: Number(settings.chatHistoryChars) || 24000,
            chatMaxRounds: Number(settings.chatMaxRounds) || 6,
            autoOrganize: settings.autoOrganize === true,
            autoOrganizeModel: settings.autoOrganizeModel || '',
            assistantMaxInputChars: Number(settings.assistantMaxInputChars) || 120000,
          })
          const state = await call('/api/memory-metabolism/status')
          setStatus(state)
          setSettings({ ...(state.config || {}) })
          setNotice({ kind: 'ok', text: t('wbSettingsSaved') })
        } catch (error) { setNotice({ kind: 'err', text: tx('wbError', { error: error.message }) }) }
      }

      const pickDoc = async (event) => {
        const file = event.target.files?.[0]
        if (!file) return
        const text = await file.text()
        if (text.length > (Number(settings.assistantMaxInputChars) || 120000)) {
          setNotice({ kind: 'err', text: tx('wbError', { error: 'document is too large' }) })
          return
        }
        setDoc({ name: file.name, text })
        event.target.value = ''
      }

      const counts = status?.counts || {}
      const total = counts.total || 0
      const active = counts.active || 0
      const candidate = counts.candidate || 0
      const fading = counts.fading || 0
      const archived = counts.archived || 0
      const disputed = counts.disputed || 0
      const chars = status?.globalChars ?? status?.chars ?? 0
      const totalChars = status?.totalChars || 0
      const budget = status?.budget || 1
      const ratio = Math.min(1, chars / Math.max(1, budget))
      const pctValue = Math.round(ratio * 100)
      const stages = [
        { key: 'wbWrite', value: total, color: 'mmx-c-purple' },
        { key: 'wbCandidate', value: candidate, color: 'mmx-c-yellow' },
        { key: 'wbActive', value: active, color: 'mmx-c-green' },
        { key: 'wbFading', value: fading, color: 'mmx-c-cyan' },
        { key: 'wbArchive', value: archived, color: 'mmx-c-red' },
        { key: 'wbDisputed', value: disputed, color: 'mmx-c-purple' },
      ]
      const modelOptions = []
      for (const provider of models) {
        for (const model of provider.models || []) modelOptions.push({ value: provider.id + '/' + model.id, label: provider.name + ' / ' + model.name })
      }

      const threadRow = (item) => h('div', { key: item.id, className: 'mmx-thread' + (item.id === activeId ? ' on' : ''), onClick: () => void selectThread(item.id) },
        h('span', { className: 'mmx-thread-dot' }),
        h('div', { className: 'mmx-thread-main' },
          h('div', { className: 'mmx-thread-title' }, item.title || t('wbNewChat')),
          h('div', { className: 'mmx-thread-meta' }, String(item.count || 0))),
        h('button', { className: 'mmx-rail-new', style: { height: '22px', padding: '0 6px' }, onClick: (event) => { event.stopPropagation(); openThreadMenu(item) } }, '⋯'),
      )

      const overviewCards = h('div', { className: 'mmx-overview' },
        h('div', { className: 'mmx-card' },
          h('div', { className: 'mmx-card-label' }, t('wbTotal')),
          h('div', { className: 'mmx-card-value' }, total, h('small', null, t('wbActive') + ' ' + active)),
          h('div', { className: 'mmx-meter' },
            h('i', { className: 'mmx-c-green', style: { width: (total ? active / total * 100 : 0) + '%' } }),
            h('i', { className: 'mmx-c-yellow', style: { width: (total ? candidate / total * 100 : 0) + '%' } }),
            h('i', { className: 'mmx-c-cyan', style: { width: (total ? fading / total * 100 : 0) + '%' } }))),
        h('div', { className: 'mmx-card' },
          h('div', { className: 'mmx-card-label' }, t('wbInjected')),
          h('div', { className: 'mmx-ring-wrap' },
            h('div', { className: 'mmx-ring', style: { '--mmx-pct': pctValue + '%' } }, h('span', null, pctValue + '%')),
            h('div', null,
              h('div', { className: 'mmx-card-value', style: { fontSize: '18px' } }, chars, h('small', null, '/ ' + budget)),
              h('div', { className: 'mmx-card-note' }, t('wbInjectedNote'))))),
        h('div', { className: 'mmx-card' },
          h('div', { className: 'mmx-card-label' }, t('wbPending')),
          h('div', { className: 'mmx-card-value' }, candidate + (orgReport?.duplicateGroups?.length || 0), h('small', null, t('wbCandidate') + ' + ' + t('wbDuplicates'))),
          h('div', { className: 'mmx-card-note' }, t('wbOrganizerHint')),
          h('div', { style: { marginTop: '8px' } }, h('button', { className: 'mmx-btn mmx-btn-org', onClick: () => void openOrganizer() }, t('wbOrganize')))),
        h('div', { className: 'mmx-card' },
          h('div', { className: 'mmx-card-label' }, t('wbReferences')),
          h('div', { className: 'mmx-card-value' }, (status?.referenceDocs || []).length),
          h('div', { className: 'mmx-card-note' }, t('wbReferencesHint')),
          h('div', { style: { marginTop: '8px' } }, h('button', { className: 'mmx-btn', onClick: () => void openEntry('references') }, t('wbOpenReferences')))))

      const flow = h('div', { className: 'mmx-flow' },
        h('div', { className: 'mmx-flow-head' },
          h('div', { className: 'mmx-flow-title' }, t('wbFlow')),
          h('div', { className: 'mmx-flow-note' }, t('wbLocalOnly'))),
        h('div', { className: 'mmx-stages' }, stages.map((stage) => h('div', { key: stage.key, className: 'mmx-stage' },
          h('div', { className: 'mmx-stage-label' }, h('span', null, t(stage.key)), h('b', null, stage.value)),
          h('div', { className: 'mmx-stage-track' }, h('i', { className: stage.color, style: { width: (total ? Math.max(3, stage.value / total * 100) : 0) + '%' } }))))))

      const header = h('div', { className: 'mmx-header' },
        h('div', { className: 'mmx-brand' },
          h('div', { className: 'mmx-logo' }, h(MemorySidebarIcon, { size: 22 })),
          h('div', null, h('h1', null, t('wbTitle')), h('p', null, t('wbSubtitle'))),
          h('div', { className: 'mmx-badges' },
            h('span', { className: 'mmx-badge mmx-badge-accent' }, t('wbPlugin')),
            h('span', { className: 'mmx-badge' }, t('wbLocal')),
            h('span', { className: 'mmx-badge' }, t('wbMarkdown')),
            h('span', { className: 'mmx-badge' }, total + ' ' + t('wbTotal')))),
        h('div', { className: 'mmx-actions' },
          h('button', { className: 'mmx-btn', onClick: () => void loadAll() }, t('wbRefresh')),
          h('button', { className: 'mmx-btn mmx-btn-org', onClick: () => void openOrganizer() }, t('wbOrganize')),
          h('button', { className: 'mmx-btn', onClick: () => void openDiagnostics() }, t('wbDiagnostics')),
          h('button', { className: 'mmx-btn', onClick: () => setSideOpen((value) => !value) }, sideOpen ? t('wbHideAssistant') : t('wbShowAssistant')),
          h('button', { className: 'mmx-btn mmx-btn-primary', onClick: () => void createThread() }, '+ ' + t('wbNewChat')),
          h('button', { className: 'mmx-btn', onClick: () => { setDrawer('settings'); setSettings({ ...(status?.config || {}) }) } }, t('wbSettings'))))

      const chatHead = h('div', { className: 'mmx-chat-head' },
        h('div', { className: 'mmx-side-title-wrap' },
          h('div', { className: 'mmx-chat-title' }, thread?.title || t('wbNewChat')),
          h('div', { className: 'mmx-side-sub' }, settings.assistantModel || t('wbAuto'))),
        h('div', { className: 'mmx-chat-tools' },
          h('button', { className: 'mmx-btn', onClick: () => { setDrawer('settings'); setSettings({ ...(status?.config || {}) }) } }, t('wbSettings')),
          h('button', { className: 'mmx-btn', onClick: () => setSideOpen(false) }, t('wbHideAssistant'))))

      const threadPicker = h('div', { className: 'mmx-thread-picker' },
        h('select', {
          value: activeId || '',
          onChange: (event) => void selectThread(event.target.value),
          disabled: threads.length === 0,
        }, threads.length
          ? threads.map((item) => h('option', { key: item.id, value: item.id }, item.title || t('wbNewChat')))
          : h('option', { value: '' }, t('wbEmptyThreads'))),
        h('button', { className: 'mmx-btn', title: t('wbNewChat'), onClick: () => void createThread() }, '+'),
        h('button', { className: 'mmx-btn', title: t('wbChats'), disabled: !thread, onClick: () => thread && openThreadMenu(thread) }, '⋯'))

      const chatBody = h('div', { className: 'mmx-chat-body', ref: bodyRef },
        loading ? h('div', { className: 'mmx-empty' }, t('wbThinking'))
          : messages.length === 0 ? h('div', { className: 'mmx-empty' },
            h('div', null, t('wbNoMessages')),
            h('div', { className: 'mmx-badge' }, t('wbLocalOnly')))
            : messages.map((message, index) => h(MemoryChatMessage, { key: message.id || index, message, t })),
        streaming ? h('div', { className: 'mmx-typing' }, h('i'), h('i'), h('i'), h('span', null, t('wbThinking'))) : null)

      const composer = h('div', { className: 'mmx-composer' },
        doc ? h('div', { className: 'mmx-file' }, tx('wbAttached', { name: doc.name }),
          h('button', { className: 'mmx-rail-new', style: { height: '18px', padding: '0 5px' }, onClick: () => setDoc(null) }, '×')) : null,
        h('textarea', {
          value: input,
          placeholder: t('wbInput'),
          onChange: (event) => setInput(event.target.value),
          onKeyDown: (event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); void send() } },
        }),
        h('div', { className: 'mmx-composer-row' },
          h('label', { className: 'mmx-btn', style: { cursor: 'pointer' } }, t('wbAttach'),
            h('input', { type: 'file', accept: '.md,.txt,.json,.csv,text/plain,text/markdown,application/json', style: { display: 'none' }, onChange: (event) => void pickDoc(event) })),
          streaming
            ? h('button', { className: 'mmx-btn mmx-btn-org', onClick: () => void stop() }, t('wbStop'))
            : h('button', { className: 'mmx-btn mmx-btn-primary', disabled: !input.trim() && !doc, onClick: () => void send() }, t('wbSend')),
          h('span', { className: 'mmx-right mmx-badge' }, t('wbModelHint'))),
        h('div', { className: 'mmx-composer-foot' },
          h('span', null, t('wbLocalOnly')),
          h('span', null, total + ' ' + t('wbTotal'))))

      const statusKey = (value) => ({ active: 'statusActive', candidate: 'statusCandidate', fading: 'statusFading', archived: 'statusArchived', disputed: 'statusDisputed', excluded: 'statusExcluded' }[value] || 'statusActive')
      const scopeKey = (value) => ({ global: 'scopeGlobal', project: 'scopeProject', reference: 'scopeReference' }[value] || 'wbAll')
      const memoryFilters = [
        { key: 'all', label: 'wbAll' },
        { key: 'global', label: 'scopeGlobal' },
        { key: 'project', label: 'scopeProject' },
        { key: 'candidate', label: 'statusCandidate' },
        { key: 'fading', label: 'statusFading' },
      ]
      const needle = memQuery.trim().toLowerCase()
      const memoryEntries = memEntries.filter((entry) => entry.scope === 'global' || entry.scope === 'project')
      const filteredMemories = memoryEntries.filter((entry) => {
        if (memFilter === 'global' && entry.scope !== 'global') return false
        if (memFilter === 'project' && entry.scope !== 'project') return false
        if (memFilter === 'candidate' && entry.status !== 'candidate') return false
        if (memFilter === 'fading' && entry.status !== 'fading') return false
        if (needle && !String(entry.text || '').toLowerCase().includes(needle)) return false
        return true
      })
      const memoryGroups = []
      const projectGroups = new Map()
      for (const entry of filteredMemories) {
        if (entry.scope === 'project') {
          if (!projectGroups.has(entry.key)) projectGroups.set(entry.key, [])
          projectGroups.get(entry.key).push(entry)
        }
      }
      if (memFilter !== 'project') {
        const globalEntries = filteredMemories.filter((entry) => entry.scope === 'global')
        if (globalEntries.length) memoryGroups.push({ key: '__global', label: t('scopeGlobal'), entries: globalEntries })
      }
      for (const [key, entries] of [...projectGroups.entries()].sort(([a], [b]) => a.localeCompare(b))) {
        memoryGroups.push({ key, label: key, entries })
      }
      const memoryRow = (entry) => h('div', { key: entry.id, className: 'mmx-memory-row' },
        h('div', { className: 'mmx-memory-main' },
          h('div', { className: 'mmx-memory-text' }, entry.text),
          h('div', { className: 'mmx-memory-meta' },
            h('span', { className: 'mmx-badge' }, t(scopeKey(entry.scope))),
            entry.section ? h('span', { className: 'mmx-badge' }, entry.section) : null,
            h('span', { className: 'mmx-badge' }, t(statusKey(entry.status))),
            entry.status === 'candidate' ? h('span', { className: 'mmx-badge mmx-c-yellow-text' }, t('wbStability') + ' ' + (Number(entry.stability) || 3)) : null,
            entry.rehearsals ? h('span', { className: 'mmx-badge' }, t('wbRehearsals') + ' ' + entry.rehearsals) : null,
            entry.mergeCount ? h('span', { className: 'mmx-badge' }, t('wbMerged') + ' ' + entry.mergeCount) : null,
            entry.pinned ? h('span', { className: 'mmx-badge mmx-badge-accent' }, t('wbNoForget')) : null,
            h('span', { className: 'mmx-badge' }, Math.round((Number(entry.retention) || 0) * 100) + '% ' + t('wbRetention')))),
        h('div', { className: 'mmx-memory-actions' },
          entry.status === 'candidate'
            ? h('button', { className: 'mmx-btn mmx-btn-primary', disabled: memBusy, onClick: () => void approveMemory(entry.id) }, t('wbApprove'))
            : h('button', { className: 'mmx-btn', disabled: memBusy, onClick: () => void feedbackMemory(entry.id) }, t('wbUseful')),
          h('button', { className: 'mmx-btn', disabled: memBusy, onClick: () => void reclassifyMemory(entry) }, entry.scope === 'global' ? t('wbMoveToProject') : t('wbMoveToGlobal')),
          h('button', { className: 'mmx-btn mmx-btn-org', disabled: memBusy, onClick: () => void archiveMemory(entry.id) }, t('wbArchive'))))

      const memoryPanel = h('section', { className: 'mmx-memory-panel' },
        h('div', { className: 'mmx-panel-head' },
          h('div', null,
            h('div', { className: 'mmx-panel-title' }, t('wbMemory')),
            h('div', { className: 'mmx-panel-sub' }, t('wbMemoryHint'))),
          h('div', { className: 'mmx-panel-count' }, filteredMemories.length + ' / ' + memoryEntries.length)),
        h('div', { className: 'mmx-memory-toolbar' },
          h('input', { className: 'mmx-memory-search', value: memQuery, placeholder: t('wbSearchMemory'), onChange: (event) => setMemQuery(event.target.value) }),
          h('div', { className: 'mmx-filter-bar' }, memoryFilters.map((filter) => h('button', { key: filter.key, className: 'mmx-filter' + (memFilter === filter.key ? ' on' : ''), onClick: () => setMemFilter(filter.key) }, t(filter.label)))),
          h('button', { className: 'mmx-btn', onClick: () => void openEntry('data') }, t('wbOpenData')),
          h('button', { className: 'mmx-btn', disabled: memBusy, onClick: () => void refreshMemories() }, t('wbRefresh'))),
        h('div', { className: 'mmx-memory-list' }, memoryGroups.length
          ? memoryGroups.map((group) => h('div', { className: 'mmx-memory-group', key: group.key },
            h('div', { className: 'mmx-memory-group-head' },
              h('b', null, group.label),
              h('span', { className: 'mmx-badge' }, String(group.entries.length)),
              group.key !== '__global'
                ? h('button', { className: 'mmx-btn', onClick: () => void openEntry('project', group.key) }, t('wbOpenProject'))
                : null),
            group.entries.slice(0, 80).map(memoryRow)))
          : h('div', { className: 'mmx-empty' }, t('wbNoMemory'))),
        h('div', { className: 'mmx-panel-foot' },
          h('span', null, t('wbDirectAction')),
          h('span', null, t('wbRetention') + ' · ' + total + ' ' + t('wbTotal'))))

      const formatSize = (bytes) => {
        const value = Number(bytes) || 0
        if (value < 1024) return value + ' B'
        if (value < 1024 * 1024) return (value / 1024).toFixed(1) + ' KB'
        return (value / 1024 / 1024).toFixed(1) + ' MB'
      }
      const referenceDocs = status?.referenceDocs || []
      const referencePanel = h('section', { className: 'mmx-memory-panel' },
        h('div', { className: 'mmx-panel-head' },
          h('div', null,
            h('div', { className: 'mmx-panel-title' }, t('wbReferences')),
            h('div', { className: 'mmx-panel-sub' }, t('wbReferencesHint'))),
          h('div', { className: 'mmx-panel-count' }, referenceDocs.length)),
        h('div', { className: 'mmx-memory-toolbar' },
          h('button', { className: 'mmx-btn', onClick: () => void openEntry('references') }, t('wbOpenReferences')),
          h('button', { className: 'mmx-btn', disabled: memBusy, onClick: () => void refreshMemories() }, t('wbRefresh'))),
        h('div', { className: 'mmx-memory-list' }, referenceDocs.length
          ? referenceDocs.map((doc) => h('div', { key: doc.name, className: 'mmx-memory-row' },
            h('div', { className: 'mmx-memory-main' },
              h('div', { className: 'mmx-memory-text' }, doc.name),
              h('div', { className: 'mmx-memory-meta' },
                h('span', { className: 'mmx-badge' }, formatSize(doc.size)),
                doc.updated ? h('span', { className: 'mmx-badge' }, shortDate(doc.updated)) : null)),
            h('div', { className: 'mmx-memory-actions' },
              h('button', { className: 'mmx-btn', onClick: () => void previewReference(doc.name) }, t('wbReferencePreview')),
              h('button', { className: 'mmx-btn', onClick: () => void openEntry('reference', doc.name) }, t('wbReferenceOpen')))))
          : h('div', { className: 'mmx-empty' }, t('wbNoReferences'))),
        refPreview
          ? h('div', { className: 'mmx-reference-preview' },
            h('div', { className: 'mmx-row', style: { justifyContent: 'space-between', alignItems: 'center' } },
              h('b', null, refPreview.name),
              h('button', { className: 'mmx-btn', onClick: () => setRefPreview(null) }, t('wbReferenceClose'))),
            h('pre', null, refPreview.content))
          : null)

      const assistantSide = h('aside', { className: 'mmx-assistant' }, chatHead, threadPicker, chatBody, composer)

      const layout = h('div', { className: 'mmx-layout' },
        h('main', { className: 'mmx-main' }, overviewCards, flow, referencePanel, memoryPanel),
        sideOpen ? assistantSide : null)
      const organizerDrawer = drawer === 'organizer' ? h('div', { className: 'mmx-drawer' },
        h('div', { className: 'mmx-drawer-head' },
          h('div', { className: 'mmx-drawer-title' }, t('wbOrganizer')),
          h('button', { className: 'mmx-drawer-close', onClick: () => setDrawer('') }, '×')),
        h('div', { className: 'mmx-drawer-body' },
          h('div', { className: 'mmx-section' },
            h('div', { className: 'mmx-section-title' }, t('wbOrganizerHint')),
            h('div', { className: 'mmx-kv' }, h('span', null, t('wbCandidates')), h('b', { className: 'mmx-c-yellow-text' }, candidate)),
            h('div', { className: 'mmx-kv' }, h('span', null, t('wbDuplicates')), h('b', { className: 'mmx-c-purple-text' }, orgReport?.duplicateGroups?.length || 0)),
            h('div', { className: 'mmx-kv' }, h('span', null, t('wbDuplicateEntries')), h('b', null, orgReport?.duplicateEntries || 0))),
          h('div', { className: 'mmx-row' },
            h('button', { className: 'mmx-btn', disabled: orgBusy, onClick: () => void scanOrganizer() }, orgBusy ? t('wbThinking') : t('wbScan')),
            h('button', { className: 'mmx-btn mmx-btn-primary', onClick: () => void askOrganizer() }, t('wbAskOrganizer'))),
          h('div', { className: 'mmx-section' },
            h('div', { className: 'mmx-section-title' }, t('wbDuplicates')),
            h('div', { className: 'mmx-list' }, orgReport?.duplicateGroups?.length
              ? orgReport.duplicateGroups.slice(0, 8).map((group, index) => h('div', { key: index, className: 'mmx-list-item' }, (group.entries || []).map((entry) => entry.text).join(' / ')))
              : h('div', { className: 'mmx-list-item' }, t('wbNoDup')))))) : null

      const settingsDrawer = drawer === 'settings' ? h('div', { className: 'mmx-drawer' },
        h('div', { className: 'mmx-drawer-head' },
          h('div', { className: 'mmx-drawer-title' }, t('wbSettings')),
          h('button', { className: 'mmx-drawer-close', onClick: () => setDrawer('') }, '×')),
        h('div', { className: 'mmx-drawer-body' },
          h('div', { className: 'mmx-field' },
            h('label', null, t('wbModel')),
            h('select', { value: settings.assistantModel || '', onChange: (event) => setSettings({ ...settings, assistantModel: event.target.value }) },
              h('option', { value: '' }, t('wbAuto')),
              modelOptions.map((option) => h('option', { key: option.value, value: option.value }, option.label)))),
          h('div', { className: 'mmx-field' }, h('label', null, t('wbHistory')), h('input', { type: 'number', min: '4000', step: '1000', value: settings.chatHistoryChars || 24000, onChange: (event) => setSettings({ ...settings, chatHistoryChars: Number(event.target.value) }) })),
          h('div', { className: 'mmx-field' }, h('label', null, t('wbRounds')), h('input', { type: 'number', min: '1', max: '12', value: settings.chatMaxRounds || 6, onChange: (event) => setSettings({ ...settings, chatMaxRounds: Number(event.target.value) }) })),
          h('div', { className: 'mmx-field' }, h('label', null, t('wbDocLimit')), h('input', { type: 'number', min: '1000', step: '1000', value: settings.assistantMaxInputChars || 120000, onChange: (event) => setSettings({ ...settings, assistantMaxInputChars: Number(event.target.value) }) })),
                    h('label', { className: 'mmx-row', style: { alignItems: 'center', gap: '8px' } },
            h('input', { type: 'checkbox', checked: settings.autoOrganize === true, onChange: (event) => setSettings({ ...settings, autoOrganize: event.target.checked }) }),
            h('span', null, t('wbAutoOrganize')),
            h('span', { className: 'mmx-hint' }, t('wbAutoOrganizeHint'))),
          h('div', { className: 'mmx-section' },
            h('div', { className: 'mmx-section-title' }, t('wbFileEntries')),
            h('div', { className: 'mmx-hint' }, t('wbPathHint')),
            h('div', { className: 'mmx-file-grid' },
              h('button', { className: 'mmx-btn', title: status?.paths?.data?.path || '', onClick: () => void openEntry('data') }, t('wbOpenData')),
              h('button', { className: 'mmx-btn', onClick: () => void copyPath('data') }, t('wbCopyPath')),
              h('button', { className: 'mmx-btn', title: status?.paths?.global?.path || '', onClick: () => void openEntry('global') }, t('wbOpenGlobal')),
              h('button', { className: 'mmx-btn', title: status?.paths?.project?.path || '', onClick: () => void openEntry('project') }, t('wbOpenProject')),
              h('button', { className: 'mmx-btn', title: status?.paths?.hostPersona?.path || '', onClick: () => void openEntry('hostPersona') }, t('wbOpenHostPersona')),
              h('button', { className: 'mmx-btn', onClick: () => void openEntry('conventions') }, t('wbOpenConventions')),
              h('button', { className: 'mmx-btn', onClick: () => void openEntry('persona') }, t('wbOpenPersona')),
              h('button', { className: 'mmx-btn', onClick: () => void openEntry('references') }, t('wbOpenReferences')),
              h('button', { className: 'mmx-btn', onClick: () => void openEntry('chats') }, t('wbOpenChats'))),
            h('div', { className: 'mmx-hint', style: { wordBreak: 'break-all', marginTop: '6px' } }, t('wbOpenData') + ': ' + (status?.paths?.data?.path || '')),
            h('div', { className: 'mmx-hint', style: { wordBreak: 'break-all' } }, t('wbOpenProject') + ': ' + (status?.paths?.project?.path || '')),
            openStatus ? h('div', { className: 'mmx-notice' + (openStatus.kind === 'err' ? ' err' : ''), style: { marginTop: '6px' } }, openStatus.text) : null),
h('div', { className: 'mmx-section' },
            h('div', { className: 'mmx-section-title' }, t('tabAbout')),
            h('div', { className: 'mmx-hint' }, 'dsh-memory-metabolism ' + (status?.version || '—') + ' · MIT'),
            h('div', { className: 'mmx-row' },
              h('a', { className: 'mmx-btn', href: REPO_URL, target: '_blank', rel: 'noreferrer noopener' }, 'GitHub'),
              h('a', { className: 'mmx-btn', href: NPM_URL, target: '_blank', rel: 'noreferrer noopener' }, 'npm'),
              h('a', { className: 'mmx-btn mmx-btn-primary', href: REPO_URL, target: '_blank', rel: 'noreferrer noopener' }, '★ ' + t('aboutStar'))),
            h('div', { className: 'mmx-about-hint' }, t('aboutStarHint'))),
          h('div', { className: 'mmx-row' },
            h('button', { className: 'mmx-btn mmx-btn-primary', onClick: () => void saveSettings() }, t('wbSaveSettings')),
            h('button', { className: 'mmx-btn', onClick: () => setDrawer('') }, t('wbClose'))),
          h('div', { className: 'mmx-notice' }, t('wbModelHint')))) : null

      const diagnosticsDrawer = drawer === 'diagnostics' ? h('div', { className: 'mmx-drawer' },
        h('div', { className: 'mmx-drawer-head' },
          h('div', { className: 'mmx-drawer-title' }, t('wbDiagnostics')),
          h('button', { className: 'mmx-drawer-close', onClick: () => setDrawer('') }, '×')),
        h('div', { className: 'mmx-drawer-body' },
          diagBusy ? h('div', { className: 'mmx-empty' }, t('wbThinking')) : !diagnostics ? h('div', { className: 'mmx-empty' }, t('wbNoDiagnostics')) : h('div', null,
            h('div', { className: 'mmx-section' },
              h('div', { className: 'mmx-section-title' }, t('wbInjectionPreview')),
              h('div', { className: 'mmx-kv' }, h('span', null, t('wbPreviewTotal')), h('b', null, (diagnostics.preview?.totalChars || 0) + ' / ' + (diagnostics.preview?.budget || 0))),
              h('div', { className: 'mmx-list' }, (diagnostics.preview?.sections || []).length
                ? diagnostics.preview.sections.map((item, index) => h('div', { key: index, className: 'mmx-list-item' },
                  h('b', null, item.title), ' · ' + item.clippedChars + ' / ' + item.chars,
                  item.truncated ? h('span', { className: 'mmx-badge mmx-c-yellow-text' }, t('wbTruncated')) : null,
                  h('div', { className: 'mmx-hint' }, item.source || '')))
                : h('div', { className: 'mmx-empty' }, t('wbNoDiagnostics')))),
            h('div', { className: 'mmx-section' },
              h('div', { className: 'mmx-section-title' }, t('wbLastInjections')),
              h('div', { className: 'mmx-list' }, (diagnostics.lastInjections || []).length
                ? diagnostics.lastInjections.map((row, index) => h('div', { key: index, className: 'mmx-list-item' },
                  shortDate(row.time) + ' · ' + (row.project || '—') + ' · ' + (row.ids?.length || 0) + ' ids · ' + (row.chars || 0) + ' chars'))
                : h('div', { className: 'mmx-empty' }, t('wbNoDiagnostics')))),
            h('div', { className: 'mmx-section' },
              h('div', { className: 'mmx-section-title' }, t('wbOrganizerState')),
              h('div', { className: 'mmx-list' },
                diagnostics.organizer?.time
                  ? h('div', { className: 'mmx-list-item' },
                    h('b', null, diagnostics.organizer.status || '—'), ' · ' + shortDate(diagnostics.organizer.time),
                    h('div', { className: 'mmx-hint' }, 'model=' + (diagnostics.organizer.model || '—') + ' · proposals=' + (diagnostics.organizer.proposals || 0) + ' · written=' + (diagnostics.organizer.written || 0) + ' · candidates=' + (diagnostics.organizer.candidates || 0) + ' · skipped=' + (diagnostics.organizer.skipped || 0) + ' · ' + (diagnostics.organizer.durationMs || 0) + 'ms'),
                    diagnostics.organizer.reason ? h('div', { className: 'mmx-hint' }, diagnostics.organizer.reason) : null,
                    diagnostics.organizer.error ? h('div', { className: 'mmx-c-red-text' }, diagnostics.organizer.error) : null)
                  : h('div', { className: 'mmx-empty' }, t('wbNoOrganizer')))),
            h('div', { className: 'mmx-section' },
              h('div', { className: 'mmx-section-title' }, t('wbErrors')),
              h('div', { className: 'mmx-list' }, (diagnostics.errors || []).length
                ? diagnostics.errors.slice(-8).reverse().map((row, index) => h('div', { key: index, className: 'mmx-list-item' },
                  shortDate(row.time) + ' · ' + (row.stage || '—'), h('div', { className: 'mmx-c-red-text' }, row.message || '')))
                : h('div', { className: 'mmx-empty' }, t('wbNoErrors')))),
            h('div', { className: 'mmx-row' },
              h('button', { className: 'mmx-btn', onClick: () => void openDiagnostics() }, t('wbDiagRefresh')),
              h('button', { className: 'mmx-btn', onClick: () => setDrawer('') }, t('wbClose')))))) : null

      const modalEl = modal ? h('div', { className: 'mmx-modal-mask', onClick: () => setModal(null) },
        h('div', { className: 'mmx-modal', onClick: (event) => event.stopPropagation() },
          modal.kind === 'actions' ? h('div', null,
            h('h3', null, modal.title || t('wbChats')),
            h('div', { className: 'mmx-row', style: { flexDirection: 'column', alignItems: 'stretch' } },
              h('button', { className: 'mmx-btn', onClick: () => setModal({ kind: 'rename', id: modal.id, value: modal.title }) }, t('wbRename')),
              h('button', { className: 'mmx-btn', onClick: () => void forkThread(modal) }, t('wbFork')),
              h('button', { className: 'mmx-btn mmx-btn-org', onClick: () => setModal({ kind: 'delete', id: modal.id }) }, t('wbDelete')),
              h('button', { className: 'mmx-btn', onClick: () => setModal(null) }, t('wbCancel'))))
            : modal.kind === 'rename' ? h('div', null,
              h('h3', null, t('wbRename')),
              h('input', { value: modal.value || '', onChange: (event) => setModal({ ...modal, value: event.target.value }), onKeyDown: (event) => { if (event.key === 'Enter') void renameThread() } }),
              h('div', { className: 'mmx-row' },
                h('button', { className: 'mmx-btn mmx-btn-primary', onClick: () => void renameThread() }, t('wbSave')),
                h('button', { className: 'mmx-btn', onClick: () => setModal(null) }, t('wbCancel'))))
            : h('div', null,
              h('h3', null, t('wbDelete')),
              h('p', null, t('wbConfirmDelete') + ' ' + t('wbDeleteHint')),
              h('div', { className: 'mmx-row' },
                h('button', { className: 'mmx-btn mmx-btn-org', onClick: () => void deleteThread() }, t('wbDelete')),
                h('button', { className: 'mmx-btn', onClick: () => setModal(null) }, t('wbCancel')))))) : null

      return h('div', { className: 'mmx-root' },
        h('style', null, WORKBENCH_CSS),
        header,
        notice ? h('div', { className: 'mmx-notice ' + (notice.kind === 'err' ? 'err' : '') }, notice.text) : null,
        layout,
        organizerDrawer,
        settingsDrawer,
        diagnosticsDrawer,
        modalEl)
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
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({ name: 'sidebar.panellist', id: 'memory-metabolism', order: 32, label: () => t('wbTitle') }, MemorySidebarIcon))
        ctx.slots.inject('main', () => ctx.slots.register({ name: 'main', key: 'memory-metabolism', inject: () => ({ t }) }, MemoryWorkbench))
      },
    }
  },
})



