# dsh-memory-metabolism / 记忆代谢

面向 DeepSeek Harness 的本地 Markdown 记忆：全页记忆工作台 + 独立记忆助手。

![记忆工作台](assets/screenshots/05-memory-workbench.png)

*截图为演示数据。*

状态：0.2.6。记忆存储、工作台、聊天和整理已可用；写入阈值和留存参数仍可调整。

## 为什么

DSH 会话会换工作区。项目记忆不应该跟着当前目录消失，记忆助手也不应该必须借用主聊天窗口或另开一个 DSH 会话。

插件把记忆保存为纯 Markdown。全局记忆在共享数据目录；项目记忆在项目自己的 `.deepseek-harness/MEMORY.md`，并带 `project.json` 和中央根目录登记表。记忆助手在插件内部运行，只有固定的记忆工具。

## 算法

目标不是记得越多越好，而是用可检查的算术，把真正值得留下的条目留在 Markdown 里。

### 写入门

每一条自动提案先打分：

    z = -3.0
      + 2.4 * explicit
      + 1.8 * durability
      + 0.8 * novelty
      + 0.6 * recurrence
      + 1.2 * consequence
      + 0.8 * actionability
      + 0.8 * sourceTrust
      + 0.4 * scopeFit

    p = sigmoid(z)

| 特征 | 含义 |
| --- | --- |
| explicit | 调用方明确表示「记住」 |
| durability / consequence | 请求的重要性，0..1 |
| novelty | 1 - 与现有条目的最大 Jaccard 相似度 |
| recurrence | 已有多少条相似条目（上限 3） |
| actionability | 是否像命令或决策 |
| sourceTrust | 用户 1.0、工具 0.8、系统 0.7、模型 0.45 |
| scopeFit | global/project/reference 1.0，working 0.3 |

p >= 0.65 写成 active；0.45 <= p < 0.65 写成 candidate；p < 0.45 丢弃自动提案。显式工具写入不会被静默丢弃。权重是手写且公开的，不是训练出来的黑箱；反馈会更新条目的信任与留存，写入分数随条目保存。

### 近似合并

追加前先用 Jaccard 找最接近的旧条目。达到 `mergeSimilarity`（0.8）就把新观察折进旧行，不再新增一条。新文本只有在「新增词多于丢失词」时才替换旧文本；importance 取两者最大值；记录合并次数。

### 候选巩固

自动提案第一次出现是 candidate：会被保存和审计，但不注入、不进入普通搜索。每有一个独立会话再次提出，就算一次复述：

    S0 = 3
    review(entry, 3) -> S = S * 1.8
    S = 3 -> 5.4 -> 9.72

`S >= consolidateStability`（9）时转 active。默认参数下就是两次跨会话复述。同一会话内重复不算。显式「记住」或手动批准立即转正。

### 留存

    R(t) = 1 / (1 + elapsedDays / (9 * S))

成功使用会让 `S` 增长（rating 2: x1.15，3: x1.8，4: x2.4），失败会收缩（x0.45）；`D` 记录难度。`R < archiveRetrievability`（0.2）且 importance < 0.65 时进入 fading，随后写入 `archive/YYYY-MM-DD.md`，从不物理删除。

### 召回

BM25（拉丁词 + 中文二元组），再算：

    0.50 * relevance + 0.15 * retention + 0.15 * importance
    + 0.10 * trust + 0.10 * pinned

MMR（`lambda = 0.72`）去掉近重复。candidate、archived、disputed、excluded 不进入结果。成功召回会调用 `recordUse`，抬高 `lastUsed`、`useCount` 和 `S`——记忆是被用出来的。

### 参考文档

长文档一文档一文件放在 `reference/`，按标题（约 900 字符）切块，用同一套 BM25 检索。命中的片段排在记忆结果之后；正文永不注入，`reference_read` 按需读全文。

### 为什么不一样

- 不用数据库、不用 embedding、不接向量服务：BM25 和 Jaccard 的分数可解释、可检查。
- 上下文有界：每个文件按 `maxInjectionChars` 裁剪；参考正文不注入；索引里只有文档名。
- 记忆有界：写入门挡掉自动噪音，近似条目合并，候选必须跨会话存活。
- 状态可读：Markdown + 稳定 id，旁路元数据只是缓存，归档而不是删除。
- 没有隐藏动作：整理器不改人格、不归档、不自动合并。

## 功能

- 全页工作台：主区是概览卡片、代谢流程和可直接操作的记忆列表；助手收在右侧可折叠栏里。
- 独立对话线程：新建、切换、重命名、Fork、删除；每线程独立历史与项目。
- 受限助手：只能调用 6 个记忆工具（搜索、读取、状态、重复检查、应用、读参考）。不能跑命令、读任意文件或碰主聊天。
- SSE 流式回复、工具 chip、停止生成。
- 只有 global / project 两种持久化作用域。reference 是独立文档库；working 是会话临时草稿，不长期注入。
- 写入门、FSRS 风格留存、BM25 + MMR 召回、近似合并与重复报告；候选跨会话复述后按稳定度 S 自动巩固。
- 「参考文档」面板：长文档一文档一文件，默认检索带片段，正文按需读取，不进注入预算。
- 设置页记忆面板：条目、候选、注入 trace、导入、阈值；「关于」页签列版本、仓库、npm、协议和一个 Star 入口，只在打开时出现，不弹窗、不自动提醒。
- 底层颜色跟随 DSH 皮肤；进度条/仪表使用固定的青、黄、紫、绿、红显示色板，换皮肤也可读。
- 无数据库、无云服务、无遥测。

## 安装

npm：

    dsh plugin add dsh-memory-metabolism

本地目录：

    dsh plugin add D:/path/to/plugin-memory-metabolism

需要 DSH 0.2.2-rc.5 或更新。安装后重启 DSH，宿主路由和侧边栏入口才会加载。

不要和 dsh-memory-palace 同时启用：两者都注册 memory_* 宿主工具，先停用其中一个。

## 快速开始

1. 打开 设置 -> 记忆代谢，确认数据目录。
2. 点左侧边栏「记忆代谢」打开工作台。
3. 新建对话，发一条决策或一个文本文件，查看工具 chip。
4. 点「整理」扫描候选和近似重复，再让助手给方案。
5. 设置页的记忆面板用于编辑条目、批准候选和导入旧记忆；「参考文档」面板列出 reference/ 下的长文档。

## 作用域

- global：跨项目偏好、硬约束、长期事实。
- project：某个项目 key 的决策和踩坑。
- reference：长文档和手册，一文档一文件；正文不注入，默认检索返回片段，reference_read 读全文。
- working：短期笔记，不进入长期注入。

## 项目 key

解析顺序：

1. .dsh-project 或 .memory-metabolism-project 标记文件。
2. projectMap 的 prefix / 正则。
3. git 根目录名。
4. 当前目录名。

项目记忆跟着项目目录走。key 只是元数据，不是中央桶；移动或复制项目时 `MEMORY.md` 一起走。两个不同根目录抢同一个 key 时，第二个会加 hash 后缀，不共享记忆。旧的中央 `projects/<key>` 会在首次登记时合并进项目，并保留备份。

## 数据目录

    ~/.dsh/memory-metabolism/
      global/MEMORY.md
      meta/projects.json          # 项目根目录登记表
      reference/<name>.md
      archive/
      backups/
      meta/index.json
      chats/index.json
      chats/<id>.json

    <项目>/.deepseek-harness/
      MEMORY.md
      project.json                # 项目 id、key、显示名、根路径
      memory/YYYY-MM-DD.md        # 每日证据日志

记忆是可手改的 Markdown，条目 id 在隐藏 HTML 注释里。聊天日志是本地 JSON，不注入记忆。

## 配置

| 键 | 默认 | 含义 |
| --- | --- | --- |
| dataDir | ~/.dsh/memory-metabolism | 全局/参考/归档共享目录 |
| projectStorage | local | `local` 项目内存储；`central` 保留旧中央分片 |
| maxInjectionChars | 6000 | 每个文件的注入预算 |
| retrieveTopK | 8 | 召回条数 |
| writeThreshold | 0.65 | 直接写入阈值 |
| candidateThreshold | 0.45 | 候选阈值 |
| mergeSimilarity | 0.8 | 近似重复合并阈值（Jaccard） |
| consolidateStability | 9 | 候选巩固阈值（FSRS S） |
| staleDays | 30 | 淡忘窗口 |
| archiveRetrievability | 0.2 | 归档阈值 |
| assistantModel | 空 | 聊天模型；空=最近会话模型，再回落第一个可用 |
| assistantMaxInputChars | 120000 | 聊天文档上限 |
| chatHistoryChars | 24000 | 回喂给模型的历史字符 |
| chatMaxRounds | 6 | 每轮聊天最多工具轮数 |

工作台设置抽屉改聊天项；设置页记忆面板改记忆阈值。

## 隐私与安全

- 记忆、聊天日志和元数据都在你选择的数据目录。
- 工作台会把当前消息、最近历史、精简记忆摘要和附件文本发给你配置的 DSH 模型。
- 助手的工具白名单固定为 6 个记忆操作；没有文件、shell、网络或主会话工具。
- HTTP 路由要求 x-memory-metabolism 头，并经过宿主请求门。
- 不要把密钥、token、密码写进记忆或聊天；控制台不会自动脱敏。

## 从 dsh-memory-palace 迁移

在 设置 -> 记忆代谢 -> 从旧记忆导入 里先 dry run，再执行导入。插件会读取用户级和当前工作区的旧记忆文件，不修改源文件。

## 开发

    node tests/core.mjs
    node tests/api.mjs
    node tests/chat-store.mjs
    node tests/chat-tools.mjs
    node tests/chat-agent.mjs
    npm pack --dry-run

聊天 agent 测试使用注入的 host kit，不需要真实 DSH 进程。

## 致谢

架构和投影方式参考 dsh-memory-palace（MIT）；全页 sidebar/main 入口参考 dsh-github-flow 的 slot 方式。见 NOTICE。

## License

MIT。
