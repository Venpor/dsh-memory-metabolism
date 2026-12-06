# dsh-memory-metabolism

Local-first Markdown memory for DeepSeek Harness, with a full-page memory workbench and an independent memory assistant.

![Memory workbench](assets/screenshots/05-memory-workbench.png)

*Screenshots use demo data.*

Status: 0.2.7. The Markdown store, workbench, chat and organizer are usable; retention/write thresholds remain tunable.

## Why

DSH sessions change workspaces. Project memory should not disappear when the working directory changes, and a memory assistant should not need the main chat window or a separate agent session to edit it.

This plugin keeps memory as plain Markdown. Global memory lives in the shared data directory; project memory lives in the project's own `.deepseek-harness/MEMORY.md`, with `project.json` and a small registry for identity and migration. The memory assistant runs inside the plugin with a fixed, restricted tool set.

## The algorithm

The goal is not to store more. It is to keep a small, auditable set of Markdown entries and decide, with visible arithmetic, what deserves to stay.

### Write gate

Every automatic proposal is scored before it can become memory:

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

| Feature | Meaning |
| --- | --- |
| explicit | the caller marked this as an explicit "remember" |
| durability, consequence | requested importance, 0..1 |
| novelty | 1 - max Jaccard similarity against existing entries |
| recurrence | how many existing entries are already similar (capped at 3) |
| actionability | imperative or decision wording |
| sourceTrust | user 1.0, tool 0.8, system 0.7, model 0.45 |
| scopeFit | global/project/reference 1.0, working 0.3 |

p >= 0.65 writes an active entry; 0.45 <= p < 0.65 writes a candidate; p < 0.45 drops an automatic proposal. Explicit tool writes are never silently dropped. The weights are hand-set and visible, not a trained black box: feedback updates the entry's trust and retention, and the score is stored with the entry.

### Near-duplicate merge

Before appending, the closest existing entry is compared by Jaccard token similarity. At or above `mergeSimilarity` (0.8) the observation is folded into the existing line instead of creating a second one. The longer text wins only when it adds more tokens than it loses; importance is raised to the maximum of both; the merge count is recorded.

### Candidate consolidation

A first automatic proposal becomes a candidate: stored and auditable, but not injected and not returned by normal search. Each independent session that proposes it again is a rehearsal:

    S0 = 3
    review(entry, 3) -> S = S * 1.8
    S = 3 -> 5.4 -> 9.72

When `S >= consolidateStability` (9), the candidate becomes active. Under the defaults that is two cross-session rehearsals. Repeats inside one session are ignored. An explicit "remember" or a manual approval promotes immediately.

### Retention

    R(t) = 1 / (1 + elapsedDays / (9 * S))

`S` grows on successful use (rating 2: x1.15, 3: x1.8, 4: x2.4) and shrinks on failure (x0.45). `D` tracks difficulty. An entry becomes `fading` when `R < archiveRetrievability` (0.2) and importance is below 0.65; it is moved to `archive/YYYY-MM-DD.md`, never deleted.

### Retrieval

BM25 over Latin words and CJK bigrams, then:

    0.50 * relevance + 0.15 * retention + 0.15 * importance
    + 0.10 * trust + 0.10 * pinned

MMR (`lambda = 0.72`) removes near-duplicates from the final set. Candidates, archived, disputed and excluded entries are filtered out. A successful retrieval calls `recordUse`, which raises `lastUsed`, `useCount` and `S` - using memory is what keeps it.

### Reference documents

Long documents are one file per name under `reference/`, chunked by heading (about 900 characters), and searched with the same BM25 scorer. Matching chunks are appended after memory results; the body is never injected. `reference_read` returns the full text on demand.

### Why this is different

- No database, no embeddings, no vector service: deterministic BM25 and Jaccard scores that can be inspected.
- Bounded context: each file is clipped to `maxInjectionChars`; reference bodies are never injected; only the index carries document names.
- Bounded memory: the gate rejects automatic noise, near-duplicates merge, and candidates must survive independent sessions.
- Human-readable state: Markdown with stable ids, sidecar metadata as a cache, archive instead of delete.
- No hidden actor: the organizer never edits persona, never archives and never merges on its own.

## Features

- Full-page workbench: overview cards, a metabolism flow and a directly editable memory list in the main pane; the assistant lives in a collapsible right sidebar.
- Independent chat threads: new, switch, rename, fork and delete. Each thread has its own history and project.
- Restricted assistant: it can only call six memory tools (search, read, status, consolidate, apply, reference read). It cannot run commands, read arbitrary files or touch the main chat.
- Streaming replies over SSE, with visible tool chips and a stop button.
- Global and project are persistence scopes. Reference documents are a separate library; working notes are session scratch, not long-term injection.
- Write gate, FSRS-style retention, BM25 + MMR retrieval, near-duplicate merging and duplicate reports; candidates consolidate through cross-session rehearsal and stability S.
- Reference panel: one file per long document, searchable by default, full text read on demand, never injected into the prompt budget.
- Optional background organizer (off by default): on `turn/end` it writes a daily evidence log, then sends extracted proposals through the same write gate. Non-explicit proposals become candidates; a candidate is promoted only after cross-session rehearsal pushes stability S past the consolidation threshold.
- Diagnostics drawer with read-only injection preview, recent injection trace, organizer state and recent errors.
- Settings dashboard for memory entries, candidates, injection trace, import and thresholds. Its About tab lists the version, repository, npm and license links, plus one GitHub Star entry; it appears only when opened, with no popups or automatic prompts.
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
| autoOrganize | false | Opt-in background organizer; off means the plugin only acts when a memory tool is called |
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
