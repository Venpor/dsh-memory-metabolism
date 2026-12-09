# dsh-memory-metabolism / 记忆代谢

[![npm version](https://img.shields.io/npm/v/dsh-memory-metabolism)](https://www.npmjs.com/package/dsh-memory-metabolism)
[![license](https://img.shields.io/npm/l/dsh-memory-metabolism)](LICENSE)

![记忆工作台](assets/screenshots/05-memory-workbench.png)

*演示数据；截图可能落后于当前版本。*

面向 DeepSeek Harness 的本地 Markdown 记忆，按项目隔离。

一个给 DeepSeek Harness 用的记忆插件。长期记忆是磁盘上的纯 Markdown，每步开始时注入一份有界的投影；插件自带全页工作台，以及一个在插件内部运行、不占用 DSH 会话的聊天助手。

全局记忆跨项目共享；项目记忆是 `<project>/.deepseek-harness/MEMORY.md`，跟着目录走。参考文档是独立的库：一文档一文件，按名字检索，正文按需读取、永不注入。这是中央分桶和数据库之外的另一种做法：文件就是存储，离开 DSH 也照样能读。

状态：0.2.7，pre-1.0。存储布局和配置键在次版本间仍可能变化；存储是纯 Markdown，升级前拷一份数据目录就够了。

## 目录

- [功能](#功能)
- [安装](#安装)
- [快速开始](#快速开始)
- [配置](#配置)
- [工作原理](#工作原理)
- [存储与作用域](#存储与作用域)
- [已知限制](#已知限制)
- [常见问题](#常见问题)
- [安全与隐私](#安全与隐私)
- [接口](#接口)
- [从 dsh-memory-palace 迁移](#从-dsh-memory-palace-迁移)
- [维护者](#维护者)
- [致谢](#致谢)
- [贡献](#贡献)
- [License](#license)

## 功能

- **Markdown 即存储**：条目是带隐藏 id 的 Markdown 行，`git diff` 能看见助手记住了什么，也能手工改删。
- **项目级作用域**：项目记忆存在项目里，key 跟着目录走，不是中央桶。
- **注入有界**：每个被投影的文件按 `maxInjectionChars` 裁剪；参考文档正文永不注入。
- **全页工作台**：概览卡片、记忆代谢流程、直接搜索与操作，右侧是可折叠的助手栏。
- **写入可审计**：权重公开的写入门、近似合并、跨会话候选巩固、FSRS 风格留存；归档代替删除。
- **默认安全**：助手只有 6 个记忆工具，没有文件、shell、网络和主会话权限；整理器默认关闭，默认配置下不订阅任何会话事件。

## 安装

```sh
dsh plugin add dsh-memory-metabolism
```

或从本地目录装：

```sh
dsh plugin add D:/path/to/plugin-memory-metabolism
```

需要 DSH 0.2.2-rc.5 或更新。安装后重启 DSH，宿主路由和侧边栏入口才会加载。

不要与 `dsh-memory-palace` 同时启用：两者都注册 `memory_*` 宿主工具，也都会注入记忆。先停一个。

升级：用同样的方式装新版本。升级不会动数据目录；想留回滚点，先拷一份。

## 快速开始

前置：DSH 0.2.2-rc.5 以上、已安装本插件、安装后重启过一次。

1. 打开 **设置 -> 记忆代谢**，数据目录应显示 `~/.dsh/memory-metabolism`。
2. 点左侧边栏 **记忆代谢**，工作台打开，显示计数、代谢流程和记忆列表。
3. 在会话里让它记住一个决定：*记住：合并前先跑 `node tests/core.mjs`。*
4. 看会话里的工具 chip，再回工作台：条目带状态（`active` 或 `candidate`）、写入分数和留存值。
5. 之后再问：*这个项目的发布前检查是什么？* 助手会带当前项目、全局记忆和参考片段调用 `memory_search`。
6. 打开 **整理** 扫描候选和近似重复，在同一列表里批准或归档。

预期结果：`MEMORY.md`（全局或项目）里多一行，工作台出现对应条目。如果条目是候选，它会被保存但不注入，直到手动批准或在第二个会话里复述。

记忆在每步开始时以 Markdown 注入，助手不用调工具就能看到。参考文档例外：只注入文档名，需要搜索或读取。

## 配置

| 键 | 默认 | 含义 |
| --- | --- | --- |
| `dataDir` | `~/.dsh/memory-metabolism` | 全局、参考、归档与聊天目录 |
| `projectStorage` | `local` | `local` 项目内存储；`central` 保留旧中央分片 |
| `projectMap` | `[]` | 项目 key 的前缀或正则规则 |
| `maxInjectionChars` | `6000` | 每个文件的注入预算 |
| `retrieveTopK` | `8` | 召回条数 |
| `writeThreshold` | `0.65` | 直接写入阈值 |
| `candidateThreshold` | `0.45` | 候选阈值 |
| `mergeSimilarity` | `0.8` | 近似合并阈值（Jaccard） |
| `consolidateStability` | `9` | 候选转正阈值（FSRS `S`） |
| `staleDays` | `30` | 控制台淡忘窗口（仅显示） |
| `archiveRetrievability` | `0.2` | 归档阈值 |
| `globalNoForget` | `true` | 全局条目固定，不淡忘 |
| `autoOrganize` | `false` | 后台整理器，默认关闭 |
| `autoOrganizeModel` | 空 | 整理器模型；空则回落 `assistantModel` |
| `autoOrganizeDelayMs` | `2500` | 整理器启动前的静默期 |
| `autoOrganizeMaxChars` | `12000` | 发给整理器的对话字符数 |
| `autoOrganizeMinChars` | `40` | 短于该值的请求跳过 |
| `assistantModel` | 空 | 聊天模型；空则用最近会话模型，再回落第一个可用 |
| `assistantMaxInputChars` | `120000` | 聊天附件上限 |
| `chatHistoryChars` | `24000` | 回喂给模型的历史字符 |
| `chatMaxRounds` | `6` | 每轮聊天的工具轮数 |

配置存在 `<dataDir>/config.json`：

```json
{
  "dataDir": "~/.dsh/memory-metabolism",
  "writeThreshold": 0.65,
  "candidateThreshold": 0.45,
  "maxInjectionChars": 6000,
  "autoOrganize": false
}
```

上面只是文件形状的示例，不是完整文件。阈值、注入预算、召回条数和聊天上限可以在设置抽屉和设置页里改；其余在插件配置里改。

`enabled` 和 `autoProject` 在插件 schema 里有声明，但 0.2.7 的运行时没有读取。要停用请在 profile 里禁用插件，改这两个键没有效果。

## 工作原理

目标不是记得更多，而是留下可审计的一小部分，并把每个决定背后的算术摆出来。下面每个机制都写了代价。

### 写入门

每条自动提案先打分，再决定能不能成为记忆：

```text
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
```

| 特征 | 0.2.x 的来源 |
| --- | --- |
| explicit | 调用方明确标记为写入 |
| durability | 请求的重要性 |
| consequence | 请求的重要性 |
| novelty | `1 - 与现有条目的最大 Jaccard 相似度` |
| recurrence | Jaccard >= 0.45 的条目数，除以 3，上限 1 |
| actionability | 是否像命令或决策 |
| sourceTrust | 用户 1.0、工具 0.8、系统 0.7、模型 0.45 |
| scopeFit | global/project/reference 1.0，working 0.3 |

`p >= 0.65` 写成 active；`0.45 <= p < 0.65` 写成 candidate；更低则丢弃自动提案。显式写入永不丢弃，即使低于候选阈值。整理器会设 `forceCandidate`，所以它的提案一律是候选，一律等第二个会话。

三个要知道的地方：

- `durability` 和 `consequence` 都读调用方的 `importance`，所以重要性实际权重是 3.0（1.8 + 1.2）。它们保留为两个特征，是为了以后能分开定义；现在没有分开。
- 权重是手写的。反馈更新的是条目的信任与留存，不是门的权重。`docs/BENCHMARK.md` 明确写了不要把它叫作 learned。
- `source` 由调用点决定，不是谁真的在写：模型调 `memory_write` 也会记成 `source: user`。只有插件内助手和整理器会走模型信任那条路。

*代价：* 显式写入一定会落盘，所以写入门拦不住一个决定自作主张写入的模型；它只过滤批量自动提案。

### 近似合并

追加前先用 Jaccard 找最接近的条目。达到 `mergeSimilarity`（0.8）就把新观察折进已有行。新文本只有在「新增词多于丢失词」时才替换旧文本；importance 取两者最大值；合并次数会被记录。

*代价：* Jaccard 是字面的。两句话意思相同但共词很少时仍是两条，只有重复报告（阈值 0.72）能看到它们。

### 候选巩固

自动提案第一次出现是 candidate：保存、可审计，但不注入、不进入普通搜索。每有一个独立会话再次提出，就算一次复述：

```text
S0 = 3
review(entry, 3): S = S * 1.8
S = 3 -> 5.4 -> 9.72
```

`S >= consolidateStability`（9，约两次跨会话复述）时转 active。同一会话内重复不算。显式「记住」或手动批准立即转正；显式写入合并进候选项时也会转正。

*代价：* 一个长会话里反复提到同一件事，也不会转正。这是最容易被当成 bug 的行为。

### 留存

```text
R(t) = 1 / (1 + elapsedDays / (9 * S))
```

成功使用会让 `S` 增长（rating 2：x1.15，3：x1.8，4：x2.4），标记错误会乘 0.45 并抬高 `D`。`R < archiveRetrievability`（0.2）且 importance < 0.65 时进入 fading，随后写入 `archive/YYYY-MM-DD.md`，不物理删除。`globalNoForget` 为真时全局条目固定，不淡忘。

*代价：* `staleDays` 只是控制台的显示标签，不是归档触发条件；触发条件是留存值。importance 高的条目哪怕从没被用过，也会一直 active。

### 召回

BM25（拉丁词 + 中文二元组），再算：

```text
0.50 * relevance + 0.15 * retention + 0.15 * importance
  + 0.10 * trust + 0.10 * pinned
```

MMR（`lambda = 0.72`）去掉近重复。candidate、archived、disputed、excluded 不进入结果。成功召回会调用 `recordUse`，抬高 `lastUsed`、`useCount` 和 `S`。

*代价：* candidate 和 archived 条目按设计搜不到，只能在工作台或用带状态过滤的 `memory_read` 看。没有 embedding，近义改写会漏。

### 参考文档

一文档一文件放在 `reference/`，按标题（约 900 字符）切块，用同一套 BM25 检索。命中的片段排在记忆结果之后；正文永不注入，`reference_read` 按需读全文。

*代价：* 模型在索引里只看到文档名，看不到内容，得自己决定去搜或读。没人问起的文档等于不存在。

### 上下文注入

- 系统提示里的那段是固定的：作用域、工具、写入规则。它不含项目 key，所以提示前缀稳定。
- 动态内容在 `agent/pre-step` 以 user message 投影：人格（可选）、约定（可选）、全局记忆、当前项目记忆，以及项目与参考文档索引。
- 投影按标题去重，所以编辑文件不会注入同一身份的第二份；压缩会移除它，下一步再注入当前版本。
- 每个被投影的文件按 `maxInjectionChars` 裁剪。没有全局上限：几个文件加起来可以超过 6000 字符。工作台卡片只报全局常驻占用，诊断抽屉报真实投影。

*代价：* 投影是 user message 而不是 system message，所以会出现在对话历史里。这是为了可审计、也能扛压缩；代价是长记忆会显示成一大段用户消息。

## 存储与作用域

### 作用域

- `global`：跨项目偏好、硬约束、长期事实。默认固定，`globalNoForget` 为真时不淡忘。
- `project`：某个项目 key 的决策和踩坑，存在该项目里。
- `reference`：长文档和手册，一文档一文件。正文不注入；默认检索返回片段，`reference_read` 读全文。
- `working`：短期笔记，不进入长期注入。

### 项目 key

解析顺序：

1. `.dsh-project` 或 `.memory-metabolism-project` 标记文件。
2. 第一个匹配的 `projectMap` 前缀或正则。
3. git 根目录名。
4. 当前目录名。

key 只是元数据，不是桶：记忆在 `<project>/.deepseek-harness/MEMORY.md`，跟着目录走。两个不同根目录抢同一个 key 时，第二个加 hash 后缀，不共享记忆。

### 数据目录

```text
~/.dsh/memory-metabolism/
  global/MEMORY.md
  reference/<name>.md
  archive/YYYY-MM-DD.md
  backups/
  config.json
  meta/index.json          # 稳定度、难度、信任、状态（缓存）
  meta/trace.json          # 最近 50 次注入 trace
  meta/projects.json       # 项目根目录登记表
  meta/feedback.jsonl      # 追加写
  chats/index.json
  chats/<id>.json

<项目>/.deepseek-harness/
  MEMORY.md
  project.json
  memory/YYYY-MM-DD.md     # 每日证据（导入与整理器）
```

每个条目是带隐藏 id 注释的 Markdown 列表行。id 在改文本后保留；删掉注释会分配新 id，旧元数据就对应不上了。每次写入都会把前一份文件拷到 `backups/`。

## 已知限制

1. **召回是字面的。** 近义词和改写会漏，Jaccard 也看不懂语义。这是需要 embedding 的理由，也是这个版本没有它的原因。
2. **注入没有全局上限。** 预算按文件算，几个文件加起来可以超。
3. **单个长会话不能把候选转正。** 这是设计，但第一次遇到会像 bug。
4. **信任是调用点信任。** 模型发起的 `memory_write` 也会记成 user 来源。
5. **`durability` 和 `consequence` 现在是同一个输入。** 重要性实际被加权两次。
6. **旁路索引只是缓存。** 删掉 `meta/index.json`，留存历史就重新开始。
7. **没有脱敏，也没有加密。** 写进去的都是明文，能读目录的人就能读内容。
8. **没有公开的基准数字。** `docs/BENCHMARK.md` 定义了指标和方法；回放工具还不存在。
9. **只在本机。** 没有同步、没有多设备、没有跨机器冲突处理。
10. **工作台只在桌面端可用**；HTTP 那半边是可选的，没有它也能用。

## 常见问题

**会改我已有的记忆文件吗？**
安装时不会。旧记忆导入默认是 dry run，从不修改源文件；正常写入只落到你选的数据目录和当前项目的 `.deepseek-harness/MEMORY.md`，并且每次写前备份。

**记忆存在哪，怎么备份？**
`~/.dsh/memory-metabolism`，加上每个项目的 `.deepseek-harness/MEMORY.md` 和 `project.json`。两者都拷走就是完整备份，没有数据库导出这一步。

**为什么我的记忆没有被注入？**
先看工作台里的状态。candidate、fading、archived、disputed 都不注入。项目条目还要求会话解析出同一个项目 key。

**为什么一个会话之后它还是候选？**
自动提案先成为 candidate，需要第二个独立会话、或手动批准，才转 active。要么有意识地用 `memory_write`，要么在工作台里批准。

**能和 dsh-memory-palace 一起用吗？**
不能。两者注册同名 `memory_*` 工具，也都会注入记忆。启用一个之前先停另一个；切换步骤见 `docs/MIGRATION.md`。

**怎么关掉它？**
在 DSH profile 里禁用插件。0.2.7 里把配置改成 `enabled: false` 没有效果。

## 安全与隐私

- 记忆、聊天日志和元数据都在你选的数据目录里。
- 工作台会把当前消息、最近聊天历史、精简记忆摘要和附件文本发给你配置的 DSH 模型。
- 开启 `autoOrganize` 后，settled 的请求对话也会发给整理器模型，并写成 `.deepseek-harness/memory/` 下的每日日志。对话里可能有密钥的话，别开。
- 助手只有 6 个记忆工具：没有文件、shell、网络和主会话权限。它的执行器不 import `fs` 或 `child_process`。
- HTTP 路由要求 `x-memory-metabolism` 头，并先过宿主请求门；没有请求门时只允许回环。
- 没有脱敏：不要把密钥、token、密码写进记忆或聊天。

## 接口

### 宿主工具

| 工具 | 参数 | 作用 |
| --- | --- | --- |
| `memory_write` | `content`、`scope`（global/project/reference/working）、`section`、`project`、`name`（参考文档）、`type`、`importance` 0..1 | 打分并写入一条；视为显式；返回条目和写入分数 |
| `memory_read` | `scope`、`project`、`section`、`status`、`limit` | 列出条目；参考文档不算条目 |
| `memory_search` | `query`、`limit`、`scope` | 排序结果；默认范围是当前项目 + 全局 + 参考；`all` 跨项目 |
| `memory_feedback` | `id`、`signal`（useful / not_useful / wrong） | 更新信任与稳定度 |
| `memory_status` | 无 | 计数、当前项目、预算、配置 |
| `memory_update` | `id`、`text`、`section` | 原地编辑，保留 id，写前备份 |
| `memory_archive` | `id` | 移到 `archive/YYYY-MM-DD.md` |
| `memory_consolidate` | 无 | 只出重复报告，不改动 |
| `memory_import` | `dryRun`（默认 true）、`cwd` | 旧记忆导入；只有 `dryRun: false` 才写 |

返回值是 `{ ok, message, ... }`；失败时 `ok: false`，原因在 `message`。

### 助手

6 个工具：`memory_search`、`memory_read`、`memory_status`、`memory_consolidate`、`memory_apply`、`reference_read`。助手用的是 `memory_apply` 而不是 `memory_write`，所以低于写入阈值的 add 会落成候选。回复走 SSE，带工具 chip 和停止按钮；每个线程同时只跑一轮，第二个请求返回 409。

### HTTP

路由在 `/api/memory-metabolism` 下，要求 `x-memory-metabolism: 1` 头；写入还要求 JSON 和同源 origin。完整路由表见 [`docs/DETAIL.md`](docs/DETAIL.md)。

## 从 dsh-memory-palace 迁移

旧记忆导入会读 `~/.deepseek-harness/MEMORY.md` 以及工作区的 `.deepseek-harness`、`.workbuddy`、`.codebuddy`，不修改源文件。入口是 **设置 -> 记忆代谢 -> 从旧记忆导入**，默认只出 dry-run 报告。备份与回滚步骤见 [`docs/MIGRATION.md`](docs/MIGRATION.md)。

## 维护者

- [Venpor](https://github.com/Venpor)

## 致谢

- dsh-memory-palace（lovezi0，MIT）：提示注入与投影架构。
- dsh-github-flow：全页 sidebar/main 的 slot 方式。

## 贡献

问题和 PR 都欢迎：<https://github.com/Venpor/dsh-memory-metabolism/issues>。

提 PR 前先跑测试和 `npm pack --dry-run`：

```sh
node tests/algorithm.mjs && node tests/core.mjs && node tests/api.mjs
node tests/chat-store.mjs && node tests/chat-tools.mjs && node tests/chat-agent.mjs && node tests/organizer.mjs
npm pack --dry-run
```

`tests/core.mjs` 覆盖 Markdown 往返、写入/读取/搜索、反馈、候选批准、留存衰减、BM25、门排序、项目标记解析和归档。聊天测试用注入的 host kit，不需要真实 DSH；宿主集成要真实测试 profile。

改存储格式要在 `CHANGELOG.md` 写迁移说明，并让测试覆盖备份路径。

## License

MIT，版权 (c) 2026 Venpor。见 [LICENSE](LICENSE)。
