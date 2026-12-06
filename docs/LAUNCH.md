# Launch kit (draft)

This file is for the maintainer. It is not published by the plugin and does not run anything. Edit the copy to match your voice before posting.

## One-line

**中文**：会遗忘，才会记住。给 DSH 的本地 Markdown 记忆，带一个全页工作台和一个只碰记忆的助手。

**English**：Local-first Markdown memory for DSH, with a full-page workbench and a memory-only assistant.

## Short post

我给 DeepSeek Harness 写了一个记忆插件。

它不是又一个向量库。记忆是 Markdown，放在一个固定目录；写入、遗忘、召回、巩固都在工作台里能看到。项目记忆按 project key 分片，不跟对话目录绑定，换工作区不会丢。

工作台里有一个独立对话：可以新建、切换、Fork 线程；发文本文件或指令，助手会调记忆工具帮你导入、合并、归档。它只拿到六个记忆工具，不能读任意文件、跑命令，也不会跑到主聊天窗口来。底层颜色跟着 DSH 皮肤，进度条和仪表用固定的青/黄/紫/绿/红显示色板。

没有数据库，没有云，没有遥测。算法是 LSTM 那套门控的拆解：写入门、遗忘门、召回门、巩固；模型权重是冻的，不训练 LSTM，先把可控的部分做扎实。

如果你也在多个项目之间切换，或者受够了用户级记忆越塞越满，可以试试。

## Screenshot shot list

1. Workbench: overview cards, metabolism flow, chat threads.
2. Chat: user/assistant messages and tool chips.
3. Organizer drawer: candidates and duplicate groups.
4. Memory list: active/candidate/fading pills, strength bars.
5. Settings: thresholds and migration.

## FAQ

**Is this a fork?** It reuses the projection architecture of dsh-memory-palace (MIT), with a new storage schema, scoping, workbench and chat.

**Does it call a model?** The memory store, retrieval and console are deterministic. The optional chat calls the model you configure; it has a fixed six-tool memory whitelist. It cannot run shell or read files.

**Where is my data?** ~/.dsh/memory-metabolism, unless you change dataDir. Chat logs live under chats/.

**Can I use it with memory-palace?** No. They register the same tool names. Migrate, then remove the old one.

**Why not a vector database?** The store is small, the user must be able to edit it, and BM25 + metadata is enough for a first version. Embeddings are an optional later layer.

**Does it adapt to themes?** Base surfaces, text and borders use DSH theme variables. Progress bars and gauges use a fixed display palette so they stay legible.
