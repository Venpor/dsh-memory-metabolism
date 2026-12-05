# dsh-memory-metabolism（记忆代谢）

给 [DeepSeek Harness](https://www.deepseek.com/harness/) 的本地优先 Markdown 记忆。没有数据库、没有向量库、没有云。

截图使用演示数据。

状态：0.1.x 早期版本。存储和控制台可用；控制器的学习部分还在校准。

[English README](README.md)

![记忆代谢仪表盘](assets/screenshots/01-dashboard.png)

## 为什么

DSH 的指令和项目记忆通常绑在工作区上。如果你在多个项目、多个目录之间切换，同一件事会被丢掉、重复，或者全挤进一个越来越大的文件。这个插件把记忆放在固定目录，用 project key 而不是对话目录来分片，并在设置里显示哪些是活跃、候选、淡忘、已归档。

磁盘上是刻意“无聊”的：

- Markdown 是真源，任何编辑器都能改。
- sidecar JSON 只存分数和时间戳，丢了可以重建。
- 不联网、不遥测、没有原生模块、不需要 GPU。

## 功能

- 四层作用域：`global`、`project`、`reference`、`working`。
- project key 从 `.dsh-project`、路径映射、git 根目录或目录名解析；换对话目录不会丢项目记忆。
- 写入门先打分；不确定的条目进候选队列。
- FSRS 风格的强度、难度、可提取性；过期只归档，不删除。
- BM25 召回，叠加强度、重要性、可信度与 MMR 去重。
- 设置里的记忆仪表盘：记忆、候选、本次会话 trace、设置、导入、重复检查。
- 插件内 **整理** 页：发一段文本文件或指令，让当前配置的 DSH 模型提议新增/修改/归档/合并；你点“应用”才落盘，助手不会自动改。
- 服务端半区可在 headless profile 加载；控制台只在桌面端出现。
- HTTP 路由优先过 DSH 宿主门禁。

## 安装

npm 发布后：

```sh
dsh plugin --profile desktop add dsh-memory-metabolism
```

从 GitHub：

```sh
dsh plugin --profile desktop add github:Venpor/dsh-memory-metabolism
```

本地目录：

```sh
dsh plugin --profile desktop add D:/path/to/plugin-memory-metabolism
```

安装后重启 DSH，打开 **设置 → 记忆代谢**。

## 快速开始

1. 在控制台新增一条记忆，或直接对 agent 说“记住……”。
2. 说明它是什么：偏好、决策、踩坑，还是参考。
3. 需要旧事实时，让 agent 用 `memory_search`。
4. 召回结果有用 / 没用 / 记错了，点一下反馈。
5. 每周跑一次“重复检查”，把不再适用的归档。
6. 要导入文档，打开 **整理**，附一个文本文件或直接粘贴，让助手提议条目。

控制台默认只读，点“编辑”才改。每次写入都有备份和 id；归档只是移到 `archive/`，不会物理删除。

## 概念

| 作用域 | 用途 | 会衰减 |
|---|---|---|
| `global` | 跨项目偏好、硬约束、长期事实 | 是 |
| `project` | 单个项目的决策、踩坑、约定 | 是 |
| `reference` | 长文档、手册、runbook | 否 |
| `working` | 会话草稿 | 不长期注入 |

project key 解析顺序：

1. 项目目录或祖先目录的 `.dsh-project` / `.memory-metabolism-project`。
2. 配置里的 `projectMap`（路径前缀或正则）。
3. git 仓库根目录名。
4. 当前目录名。

key 按会话解析，不存全局；两个不同项目的会话不会互相覆盖“当前项目”。

## 数据

```text
~/.dsh/memory-metabolism/
  global/MEMORY.md
  projects/<key>/MEMORY.md
  reference/<name>.md
  working/<session>.md
  archive/
  meta/index.json
  meta/trace.json
  meta/feedback.jsonl
  backups/
  config.json
  persona.md          # 可选，agent 只读
  conventions.md      # 可选，agent 只读
```

条目带隐藏 id：

```markdown
## 项目约定

<!-- id: m_ab12 -->
- 提交前先跑测试，不要直接推 main。
```

改文字 id 不变；删了 id 才会重新分配。

## 迁移

这个插件和 `dsh-memory-palace` 注册相同的工具名，不能同时启用。

1. 备份 profile 的 `package.json`、`pnpm-lock.yaml`、`cordis.patch.yml`。
2. 在控制台 **设置 → 从旧记忆导入 → Dry run** 看报告。
3. 停用或移除 `dsh-memory-palace`。
4. 安装本插件，重启 DSH，执行导入。
5. 检查计数、搜索几条已知事实。
6. 保留原 `~/.deepseek-harness/MEMORY.md` 一两周。

详细回滚见 [docs/MIGRATION.md](docs/MIGRATION.md)。

## 隐私与安全

- 存储、召回和控制台不联网、不遥测、不收集分析数据。
- 可选的 **整理** 页会把文档、指令和一份精简记忆索引发送给你配置的 DSH 模型；不要把密钥或密码贴进去。
- 所有数据在你选择的目录里。
- HTTP 路由默认只认回环，要求自定义头、JSON、同源检查，并优先交给宿主门禁。
- agent 只能通过工具写记忆，不能删文件；归档是软删除且有备份。
- 不要把凭据、token、密码写进记忆；控制台不会自动打码。

## 开发

```sh
node --check index.js
node --check client.js
node tests/core.mjs
node tests/api.mjs
npm pack --dry-run
```

没有构建步骤。客户端是单文件，因为 DSH 客户端模块加载器不支持相对导入。

## 许可

MIT。投影与注入架构参考 [dsh-memory-palace](https://github.com/lovezi0/dsh-memory-palace)（MIT）；记忆动力学、作用域、存储 schema 和控制台是新实现。见 [NOTICE](NOTICE)。