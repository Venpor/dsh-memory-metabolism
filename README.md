# dsh-memory-metabolism

Local-first Markdown memory for [DeepSeek Harness](https://www.deepseek.com/harness/). Write, forget, retrieve and consolidate memory without a database, a vector store, or a cloud service.

[中文说明](README.zh.md)

![Memory metabolism dashboard](assets/screenshots/01-dashboard.png)

*Screenshots use demo data.*

Status: early (0.1.x). The storage format and console are usable; the learned parts of the controller are still being calibrated.

## Why

Harness instructions and project memory are usually tied to a workspace. If you work across several projects or directories, the same facts get lost, duplicated, or buried in one giant file. This plugin keeps memory at a stable path, scopes it by a project key instead of the session cwd, and shows what is active, fading, waiting for approval, or already archived.

It is deliberately boring on disk:

- Markdown is the source of truth. You can edit it with any editor.
- A sidecar JSON stores scores and timestamps; it can be rebuilt.
- No telemetry, no network calls, no native modules, no GPU.

## Features

- Four scopes: `global`, `project`, `reference`, `working`.
- Project keys resolved from `.dsh-project`, a path map, a git root, or the directory name. Changing the conversation directory does not lose project memory.
- A write gate scores new entries before they enter the active set; uncertain entries go to a candidate queue.
- FSRS-style retention (strength, difficulty, retrievability) with archival instead of deletion.
- BM25 retrieval with retention, importance, trust and MMR diversity.
- A Settings section with a memory dashboard, entry editor, candidate queue, injection trace, import and duplicate check.
- An in-plugin **Organize** tab: send a text document or instruction, let the configured DSH model propose add/update/archive/merge changes, then apply or discard them. The organizer never writes on its own.
- Server half works in headless profiles; the console is desktop-only.
- All HTTP routes pass the host request gate when the host provides one.

## Install

Once published on npm:

```sh
dsh plugin --profile desktop add dsh-memory-metabolism
```

From GitHub:

```sh
dsh plugin --profile desktop add github:Venpor/dsh-memory-metabolism
```

From a local checkout:

```sh
dsh plugin --profile desktop add /path/to/plugin-memory-metabolism
```

Restart DSH after installing. Open **Settings → 记忆代谢 / Memory metabolism**.

The server half does not require `webServer`. If you install it in a headless profile, the tools and injection still work; the console will not appear.

## Quick start

1. Open the memory console and add one entry, or ask the agent to remember something durable.
2. Say what the entry is for: a preference, a decision, a pitfall, or a reference.
3. Let the agent use `memory_search` when a question needs an old fact.
4. Use the feedback buttons when a retrieved memory was useful, not useful, or wrong.
5. Once a week, run **Duplicate check** and archive what no longer applies.
6. To import a document, open **Organize**, attach a text file or paste it, and ask the organizer to propose entries.

The console is read-only until you press **Edit**. Every write keeps a backup and an id; archiving moves the entry to `archive/`, it does not delete it.

## Concepts

### Scopes

| Scope | Use it for | Decays |
|---|---|---|
| `global` | Preferences, hard constraints, facts that apply to every project | yes |
| `project` | Decisions, pitfalls and conventions of one project | yes |
| `reference` | Long documents, manuals, runbooks | no |
| `working` | Session scratchpad | not injected long-term |

### Project key

Resolution order:

1. `.dsh-project` or `.memory-metabolism-project` in the project directory or an ancestor.
2. `projectMap` in the plugin config: a path prefix or regular expression.
3. The git repository root name.
4. The current directory name.

The key is resolved per session, not stored globally. Two sessions in different projects do not overwrite each other's current project.

### Write, forget, retrieve, consolidate

- **Write**: a score combines explicitness, durability, novelty, recurrence, consequence, actionability, source trust and scope fit. High scores enter the active set; middle scores enter the candidate queue; low scores are rejected.
- **Forget**: every entry has stability and difficulty. Retrievability decays over time. Low-retrievability, low-importance entries become `fading`; archiving is explicit and reversible.
- **Retrieve**: BM25 produces candidates; retention, importance, trust and pinning rerank them; MMR removes near-duplicates.
- **Consolidate**: token overlap finds near-duplicate groups. The console reports them; it does not merge automatically.

The project uses an LSTM-inspired decomposition (write gate, retention gate, retrieval gate, consolidation) but does **not** train an LSTM. The model weights are frozen; only the small controller and per-entry state are updated. A learned gate is on the roadmap.

## Data layout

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
  persona.md          # optional, read-only to the agent
  conventions.md      # optional, read-only to the agent
```

Entries carry a hidden id:

```markdown
## 项目约定

<!-- id: m_ab12 -->
- 提交前先跑测试，不要直接推 main。
```

The id survives edits. If you delete the id, a new one is assigned.

## Configuration

Set these in the plugin config or edit `config.json` in the data directory:

| Key | Default | Meaning |
|---|---|---|
| `dataDir` | `~/.dsh/memory-metabolism` | Shared data directory |
| `projectMap` | `[]` | `[{ "prefix": "D:\\work\\foo", "key": "foo" }]` |
| `writeThreshold` | `0.65` | Above this, a candidate is active |
| `candidateThreshold` | `0.45` | Between this and `writeThreshold`, candidate |
| `maxInjectionChars` | `6000` | Per-file injection budget |
| `retrieveTopK` | `8` | Results per search |
| `staleDays` | `30` | Soft stale window for the console |
| `archiveRetrievability` | `0.2` | Archive low-importance entries below this |
| `assistantModel` | empty | Optional `provider/model` for the organizer; empty uses the last session model, then the first available model |
| `assistantMaxInputChars` | `120000` | Maximum document size the organizer accepts |

The console's **Settings** tab edits the numeric fields.

## Persona and conventions

`persona.md` and `conventions.md` are optional. They are injected as read-only context. The agent cannot write them through the memory tools. If you do not use them, the plugin does not create them.

## Privacy and security

- No network, no telemetry, no analytics for storage, retrieval or the console.
- The optional Organize tab sends the document, the instruction and a compact memory index to the DSH model you configured. Do not paste credentials or passwords there.
- All data stays in the data directory you choose.
- HTTP routes are loopback-only by default, require a custom header, JSON content type and same-origin check, and delegate to the host request gate when it exists.
- The agent can write memory through tools, but cannot delete files; archiving is soft and backed up.
- Do not put credentials in memory. The console does not redact secrets; keep them in DSH credentials or environment variables.

## Migration from dsh-memory-palace

The two plugins register the same memory tool names. Do not run both.

1. Back up the profile's `package.json`, `pnpm-lock.yaml` and `cordis.patch.yml`.
2. Dry-run the import from the console (**Settings → 从旧记忆导入 → Dry run**).
3. Disable or remove `dsh-memory-palace` from the profile.
4. Install this plugin, restart DSH, and run **执行导入**.
5. Check the console counts and search a few known facts.
6. Keep the original `~/.deepseek-harness/MEMORY.md` until you are satisfied.

See [docs/MIGRATION.md](docs/MIGRATION.md) for the detailed rollback path.

## Development

```sh
node --check index.js
node --check client.js
node tests/core.mjs
node tests/api.mjs
node tests/assistant.mjs
npm pack --dry-run
```

There is no build step. The client is a single file because the DSH client module loader does not support relative imports.

## Credits

The projection and prompt-injection architecture is derived from [dsh-memory-palace](https://github.com/lovezi0/dsh-memory-palace) (MIT). The memory dynamics, scoping, storage schema and console are new work. See [NOTICE](NOTICE).

## License

MIT