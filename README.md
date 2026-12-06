# dsh-memory-metabolism

Local-first Markdown memory for DeepSeek Harness, with a full-page memory workbench and an independent memory assistant.

![Memory workbench](assets/screenshots/05-memory-workbench.png)

*Screenshots use demo data.*

Status: 0.2.4. The Markdown store, workbench, chat and organizer are usable; retention/write thresholds remain tunable.

## Why

DSH sessions change workspaces. Project memory should not disappear when the working directory changes, and a memory assistant should not need the main chat window or a separate agent session to edit it.

This plugin keeps memory as plain Markdown. Global memory lives in the shared data directory; project memory lives in the project's own `.deepseek-harness/MEMORY.md`, with `project.json` and a small registry for identity and migration. The memory assistant runs inside the plugin with a fixed, restricted tool set.

## Features

- Full-page workbench: overview cards, a metabolism flow and a directly editable memory list in the main pane; the assistant lives in a collapsible right sidebar.
- Independent chat threads: new, switch, rename, fork and delete. Each thread has its own history and project.
- Restricted assistant: it can only call six memory tools (search, read, status, consolidate, apply, reference read). It cannot run commands, read arbitrary files or touch the main chat.
- Streaming replies over SSE, with visible tool chips and a stop button.
- Global and project are persistence scopes. Reference documents are a separate library; working notes are session scratch, not long-term injection.
- Write gate, FSRS-style retention, BM25 + MMR retrieval, near-duplicate merging and duplicate reports; candidates consolidate through cross-session rehearsal and stability S.
- Reference panel: one file per long document, searchable by default, full text read on demand, never injected into the prompt budget.
- Background organizer on `turn/end`: writes a daily evidence log, then sends extracted proposals through the same write gate. Non-explicit proposals become candidates; a candidate is promoted only after cross-session rehearsal pushes stability S past the consolidation threshold.
- Diagnostics drawer with read-only injection preview, recent injection trace, organizer state and recent errors.
- Settings dashboard for memory entries, candidates, injection trace, import and thresholds.
- Theme-aware base surfaces. Progress bars and gauges use a fixed cyan/yellow/purple/green/red display palette so they stay legible on any DSH skin.
- No database, no cloud service, no telemetry.

## Install

From npm:

    dsh plugin add dsh-memory-metabolism

From a local checkout:

    dsh plugin add D:/path/to/plugin-memory-metabolism

The plugin requires DSH 0.2.2-rc.5 or newer. Restart DSH after installing so the host routes and the sidebar entry load.

Do not enable this plugin together with dsh-memory-palace: both register memory_* host tools. Stop one before starting the other.

## Quick start

1. Open Settings -> Memory metabolism and check the data directory.
2. Click the Memory metabolism entry in the left sidebar to open the workbench.
3. Create a chat, send a decision or a text document, and review the tool chips.
4. Use Organize to scan candidates and near-duplicates, then ask the assistant for a plan.
5. Use the settings dashboard for entry edits, candidate approval and legacy import; the Reference panel lists long documents under reference/.

## Scopes

- global: cross-project preferences, hard constraints and long-lived facts.
- project: decisions and pitfalls for one project key.
- reference: long documents and manuals, one file per document; body text is not injected, default retrieval returns snippets, and reference_read returns the full text.
- working: short-lived notes; not injected as long-term memory.

## Project key

Resolution order:

1. A .dsh-project or .memory-metabolism-project marker file.
2. The first matching projectMap prefix or regular expression.
3. The git root directory name.
4. The current directory name.

Project memory follows the project directory. The key is metadata, not a central bucket: `<project>/.deepseek-harness/MEMORY.md`. Moving or copying the project brings the file along; if two different roots claim the same key, the second gets a hash suffix instead of sharing memory. Legacy central `projects/<key>` files are merged into the project on first registration, with a backup.

## Data layout

    ~/.dsh/memory-metabolism/
      global/MEMORY.md
      meta/projects.json          # project root registry
      reference/<name>.md
      archive/
      backups/
      meta/index.json
      chats/index.json
      chats/<id>.json

    <project>/.deepseek-harness/
      MEMORY.md
      project.json                # project id, key, display name, root
      memory/YYYY-MM-DD.md        # daily evidence (import/auto organizer)

Memory is human-editable Markdown. Entry ids live in hidden HTML comments. Chat logs are local JSON and are not injected into memory.

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| dataDir | ~/.dsh/memory-metabolism | Shared global/reference/archive directory |
| projectStorage | local | `local` stores project memory in the project; `central` keeps the legacy bucket |
| maxInjectionChars | 6000 | Per-file injection budget |
| retrieveTopK | 8 | Retrieval depth |
| writeThreshold | 0.65 | Direct-write threshold |
| candidateThreshold | 0.45 | Candidate threshold |
| mergeSimilarity | 0.8 | Near-duplicate merge threshold (Jaccard) |
| consolidateStability | 9 | Candidate consolidation threshold (FSRS S) |
| staleDays | 30 | Fading window |
| archiveRetrievability | 0.2 | Archive threshold |
| assistantModel | empty | Chat provider/model; empty = last session model, then first available |
| assistantMaxInputChars | 120000 | Document limit for chat attachments |
| chatHistoryChars | 24000 | Prior chat text sent back to the model |
| chatMaxRounds | 6 | Tool-call rounds per chat turn |
| autoOrganize | true | Run the background organizer after a request settles |
| autoOrganizeModel | empty | Organizer model; empty falls back to `assistantModel` |
| autoOrganizeDelayMs | 2500 | Quiet period before the organizer runs |

The workbench settings drawer edits chat-specific values and provides file entries for memory, persona, conventions and logs. The settings dashboard edits memory thresholds.

## Privacy and security

- Memory, chat logs and metadata stay under the data directory you choose.
- The workbench sends the current message, recent chat history, a compact memory summary and the attached text to the configured DSH model provider.
- With auto-organize enabled, the settled request transcript is sent to the organizer model and a local daily log is written under `.deepseek-harness/memory/`. Disable it if transcripts contain secrets.
- The assistant's tool list is fixed at six memory operations. It has no filesystem, shell, network or main-session tools.
- HTTP routes require the x-memory-metabolism header and pass the host request gate when one exists.
- Do not paste credentials, tokens or passwords into memory or chat. The console does not redact them.

## Migration from dsh-memory-palace

The plugin can import legacy user and workspace memory without modifying the source files. Use Settings -> Memory metabolism -> Legacy import. The import reads ~/.deepseek-harness/MEMORY.md and workspace .deepseek-harness, .workbuddy and .codebuddy memory files. It writes a dry-run report by default.

## Development

    node tests/core.mjs
    node tests/api.mjs
    node tests/chat-store.mjs
    node tests/chat-tools.mjs
    node tests/chat-agent.mjs
    npm pack --dry-run

The chat agent test uses an injected host kit, so it does not need a live DSH process.

## Credits

Architecture and projection approach informed by dsh-memory-palace (MIT). The full-page sidebar/main entry follows the dsh-github-flow slot pattern. See NOTICE.

## License

MIT.
