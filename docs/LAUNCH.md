# Launch kit (draft)

This file is for the maintainer. It is not published by the plugin and does not run anything. Edit the copy to match your voice before posting.

## One-line

**中文**：会遗忘，才会记住。给 DSH 的本地 Markdown 记忆，带一个记忆代谢仪表盘。

**English**：Local-first Markdown memory for DSH, with a metabolism you can see.

## Short post

我给 DeepSeek Harness 写了一个记忆插件。

它不是又一个向量库。记忆是 Markdown，放在一个固定目录；写入、遗忘、召回、巩固都能在设置里的仪表盘看到。项目记忆按 project key 分片，不跟对话目录绑定，换工作区不会丢。

没有数据库，没有云，没有遥测。算法是 LSTM 那套门控的拆解：写入门、遗忘门、召回门、巩固；模型权重是冻的，不训练 LSTM，先把可控的部分做扎实。

如果你也在多个项目之间切换，或者受够了用户级记忆越塞越满，可以试试。

## Screenshot shot list

1. Dashboard: counts, budget bar, project key.
2. Memory list: active/candidate/fading pills, strength bars.
3. Candidate queue.
4. Injection trace for one session.
5. Settings: thresholds and migration.

## FAQ

**Is this a fork?** It reuses the projection architecture of dsh-memory-palace (MIT), with a new storage schema, scoping and console.

**Does it call a model?** The core path does not. The console and tools are deterministic. An LLM-assisted consolidation pass is planned, not shipped.

**Where is my data?** `~/.dsh/memory-metabolism`, unless you change `dataDir`.

**Can I use it with memory-palace?** No. They register the same tool names. Migrate, then remove the old one.

**Why not a vector database?** The store is small, the user must be able to edit it, and BM25 + metadata is enough for a first version. Embeddings are an optional later layer.
