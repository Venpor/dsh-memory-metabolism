# Design detail

## Layers

```text
L5 console        settings section: memory, candidates, trace, settings
L4 API/tools      memory_* tools + /api/memory-metabolism/*
L3 context        session snapshot, project key, projection, trace
L2 dynamics       write gate, trust, retention, retrieval, consolidation
L1 index          Markdown parser, BM25, metadata
L0 storage        Markdown, sidecar JSON, backups, archive
```

L0 is the only layer that touches files. L2 never calls `fs.writeFile` directly; it returns entries and actions. The console and the tools both call the same service layer, so a write from the UI and a write from the agent use the same gate, backup and metadata path.

## Storage

- Global memory is `<dataDir>/global/MEMORY.md`. Project memory is `<project>/.deepseek-harness/MEMORY.md` plus `project.json`; the data directory keeps `meta/projects.json` as a root registry and legacy `projects/<key>/MEMORY.md` for migration. Reference documents live under `<dataDir>/reference/<name>.md`.
- Each entry has a hidden `<!-- id: ... -->` comment. The id survives text edits; deleting the comment assigns a new id.
- `meta/index.json` stores per-entry `S`, `D`, trust, use count, last use, status, importance and timestamps. It is a cache, not the source of truth; if it is lost, entries are rebuilt with defaults.
- `meta/trace.json` stores the last 50 injection traces.
- `meta/feedback.jsonl` is append-only.
- Every write copies the previous file to `backups/<timestamp>-<name>`.

The parser accepts files without ids (for migration) and assigns stable ids from scope + section + text. It strips deleted-line tombstones when projecting, not when storing.

## Write gate

Features:

| Feature | Source |
|---|---|
| explicit | the caller passed an explicit write |
| durability | importance estimate |
| novelty | 1 - max Jaccard similarity to existing entries |
| recurrence | how many existing entries are similar |
| consequence | importance estimate |
| actionability | imperative/decision words |
| sourceTrust | user > tool > system > model |
| scopeFit | global/project/reference > working |

`p = sigmoid(w · x + b)`, with initial weights explicit 2.4, durability 1.8, novelty 0.8, recurrence 0.6, consequence 1.2, actionability 0.8, sourceTrust 0.8, scopeFit 0.4 and bias -3.0. Above `writeThreshold` the entry is active; between `candidateThreshold` and `writeThreshold` it is a candidate; below that it is rejected when the caller marked the write as automatic. Explicit tool writes are not silently dropped.

Near-duplicates are merged before insertion. If the best Jaccard similarity reaches `mergeSimilarity` (default 0.8), the new observation is folded into the existing entry. The longer text replaces the old one only when it adds more tokens than it loses; importance is raised to the maximum of both, the merge count is recorded, and no second line is written. Exact duplicates follow the same path.

A candidate does not become active through an ad-hoc counter. Each independent session that proposes it again counts as a rehearsal: `review(entry, 3)` raises FSRS stability `S`. When `S` reaches `consolidateStability` (default 9, roughly two cross-session rehearsals) the entry becomes active. Repeats inside one session do not count. An explicit "remember" or a manual approval still promotes immediately.

The weights are a starting point, not a trained model. Feedback is recorded and updates per-entry trust and retention; learned gate weights are planned for a later release.

## Retention

FSRS-style, simplified for pure JavaScript:

```text
R(t) = 1 / (1 + elapsedDays / (9 * S))
```

`S` grows on successful use and shrinks on "wrong"; `D` rises on failure. An entry becomes `fading` when `R < archiveRetrievability` and importance is below 0.65. Nothing is deleted: archiving moves the entry to `archive/YYYY-MM-DD.md` and marks the metadata.

## Retrieval

1. BM25 over the query (Latin words + CJK bigrams).
2. Filter excluded, archived and disputed entries.
3. Score: `0.50 * relevance + 0.15 * retention + 0.15 * importance + 0.10 * trust + 0.10 * pinned`.
4. MMR with `lambda = 0.72` removes near-duplicates.

Reference documents are chunked from their raw Markdown and searched with the same BM25 scorer; matching chunks are appended after memory results. They are never injected into the prompt, and their synthetic ids are not stored in metadata.

The trace records projection snapshots (file headings + ids) and search results (query + scored ids). It is diagnostic only; it is not fed back into retrieval.

## Context injection

- The system prompt section is constant. It explains the scopes, tools and write rules. Constant text keeps the prompt prefix stable.
- Dynamic content is projected as user messages at `agent/pre-step`: persona (optional), conventions (optional), global memory, current project memory and an index of projects/references. Each projection has a heading identity; the same file is not injected twice in one surface. Compaction removes it, so the next step re-injects the current version.
- The projection is deduplicated by heading, not by full text: editing a memory file does not cause a second copy of the same file identity.
- The current project is resolved from the session cwd at projection time; registration writes/reads the project-local `MEMORY.md` and records a collision-safe key in `meta/projects.json`. The system prompt never contains a project key, so two sessions with different projects do not share a cached key.

Limitations: the projection is a user message, not a system message. It is visible in the conversation history. This is intentional; it makes the injection auditable and survives compaction.

## Auto organizer

The organizer is opt-in (`autoOrganize=false` by default). With the default config the plugin subscribes to no session events at all; it only acts when a `memory_*` tool is called. When enabled, it listens to `session/event` and keeps a per-session buffer of real user, assistant and tool-result text. A request may span several agent turns, so `turn/end` only resets a quiet timer; it does not settle immediately. A new user message settles the previous request first.

After the quiet period it:

1. Writes the buffered request to `<project>/.deepseek-harness/memory/YYYY-MM-DD.md` as evidence.
2. Calls a model without tools and asks for a JSON array of durable proposals.
3. Sends each proposal through `service.write` with the same write gate, near-duplicate merge and deduplication. Non-explicit content becomes a candidate; explicit "remember" requests may become active.
4. Persists the run summary in `meta/organizer.json` and errors in `meta/errors.jsonl`.

It never edits persona, archives, merges or runs commands. Plan mode and the plugin chat do not feed it. Turning `autoOrganize` on requires a DSH restart, because the listener is registered at load time.

## Diagnostics

`GET /diagnostics` returns a read-only report: resolved paths, the exact projection sections that would be injected (with character counts and truncation), recent injection traces, the last organizer run and recent errors. The preview reads files but does not call a model or write anything. The workbench opens it from the header "Diagnostics" button.

## Workbench and memory chat

The plugin registers a sidebar entry and a full `main` view, following the same slot pattern as `dsh-github-flow`. The main pane contains the overview cards, the metabolism flow and a directly operable memory list. The assistant is a collapsible right sidebar with threads, chat and composer; organizer and chat settings open as drawers. The existing Settings section remains the memory administration panel. It also has a passive About tab with the plugin version, repository, npm and license links and one GitHub Star entry; nothing is shown or prompted until the tab is opened.

The chat is a custom restricted agent loop, not a DSH session:

1. The user sends text or a text attachment in a thread.
2. The server builds a system prompt with the current project, counts and the fixed tool rules, plus recent thread text capped by `chatHistoryChars`.
3. It calls `ctx.llm.stream` with six tools: `memory_search`, `memory_read`, `memory_status`, `memory_consolidate`, `memory_apply`, `reference_read`.
4. The loop executes tool calls through the memory service only; it appends tool results and continues until `stop` or `chatMaxRounds`. Successful retrieval calls `recordUse`, so injection and search reinforce `lastUsed`, `useCount` and FSRS stability.
5. Text deltas and tool events stream to the client over SSE. The assistant message and tool chips are persisted in `chats/<id>.json`.
6. No DSH session is created, no `ctx.subagent` is used and nothing is written to the main chat.

The tool executor does not import `fs` or `child_process` and does not access `ctx.tools`; a document cannot grant extra tools through prompt injection. Writes still use the same write gate, ids, backups and retention metadata as the host tools.

Threads are independent and can be renamed, forked or deleted. Each thread has a project and its own history. One thread generates at a time; a second request returns 409. The stop route or a closed response aborts the loop.

## Display colors

Base surfaces, text, borders and inputs inherit DSH theme variables. Progress bars, gauges, stage tracks, badges and active markers use a fixed display palette (cyan, yellow, purple, green, red) so they remain legible across skins. The palette is a CSS token block in `client.js`; there is no separate color file, color theme or user color picker.

## API and request gate

Routes live under `/api/memory-metabolism`:

| Method | Path | Purpose |
|---|---|---|
| GET | `/status` | counts, injected chars, total chars, project list, config |
| GET | `/entries` | list entries, optional scope/project/status/section |
| GET | `/trace` | recent injection trace |
| POST | `/write` | write one entry |
| POST | `/update` | edit an entry |
| POST | `/feedback` | useful / not_useful / wrong |
| POST | `/approve` | promote a candidate |
| POST | `/archive` | archive an entry |
| POST | `/consolidate` | duplicate report |
| GET | `/reference?name=` | read one reference document |
| POST | `/import` | legacy import, dry run by default |
| GET | `/chat/threads` | thread list |
| POST | `/chat/threads` | create a thread |
| GET | `/chat/thread?id=` | thread detail |
| PATCH | `/chat/thread?id=` | rename or set project |
| DELETE | `/chat/thread?id=` | delete a thread |
| POST | `/chat/fork?id=` | fork a thread |
| POST | `/chat/message?id=` | SSE chat turn |
| POST | `/chat/stop?id=` | abort an active turn |
| GET | `/chat/models` | provider/model list |
| GET/POST | `/config` | memory thresholds and chat settings |

Every request first asks the host's `connection.requestRejection` or `connection.admit`. If the host has no gate, the route falls back to loopback-only. All routes require `x-memory-metabolism: 1`; writes additionally require `application/json` and a same-origin or app-scheme origin.

## Compatibility

- The server half does not hard-inject `webServer` or `webStartup`; those are optional. This is what lets a headless profile load the plugin.
- The client half is a single file. It registers a Settings section plus a `sidebar.panellist` entry and a `main` view through `slots`.
- `peerDependencies` are host packages only. The plugin does not bundle `@deepseek-ai/dsh-*` packages, so pnpm cannot hoist them over the host's own copies.
- Tool names overlap with `dsh-memory-palace`. Do not enable both.

## Failure modes

| Situation | Behavior |
|---|---|
| Host has no request gate | Loopback-only fallback |
| Sidecar lost | Rebuilt with defaults; Markdown untouched |
| Chat LLM unavailable | Chat shows an error; memory write/read/search still work |
| Project key ambiguous | Falls back to the directory name; console shows the key |
| Concurrent writes | Per-file async lock + atomic write |
| User edits a file | Re-parsed on next read; ids preserved when the comment remains |
| Console request fails | UI shows the error; no partial writes |
| Plugin disabled | Markdown remains readable; no injection or tools |

## Tests

`tests/core.mjs` covers Markdown round-trip, write/read/search, feedback, candidate approval, FSRS decay, BM25, write-gate ordering, project marker resolution and archiving. `tests/chat-store.mjs`, `tests/chat-tools.mjs` and `tests/chat-agent.mjs` cover thread persistence, the restricted tool executor and the streaming tool loop.

The host integration (tools, projection, HTTP gate) needs a real DSH profile. Use a test profile first; the desktop profile is not the place for a first run.