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

- One Markdown file per scope: `global/MEMORY.md`, `projects/<key>/MEMORY.md`, `reference/<name>.md`.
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

`p = sigmoid(w · x + b)`. Above `writeThreshold` the entry is active; between `candidateThreshold` and `writeThreshold` it is a candidate; below that it is rejected when the caller marked the write as automatic. Explicit tool writes are not silently dropped.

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

The trace records projection snapshots (file headings + ids) and search results (query + scored ids). It is diagnostic only; it is not fed back into retrieval.

## Context injection

- The system prompt section is constant. It explains the scopes, tools and write rules. Constant text keeps the prompt prefix stable.
- Dynamic content is projected as user messages at `agent/pre-step`: persona (optional), conventions (optional), global memory, current project memory and an index of projects/references. Each projection has a heading identity; the same file is not injected twice in one surface. Compaction removes it, so the next step re-injects the current version.
- The projection is deduplicated by heading, not by full text: editing a memory file does not cause a second copy of the same file identity.
- The current project key is resolved from the session cwd at projection time. The system prompt never contains a project key, so two sessions with different projects do not share a cached key.

Limitations: the projection is a user message, not a system message. It is visible in the conversation history. This is intentional; it makes the injection auditable and survives compaction.

## Organizer

The **Organize** tab is an optional, user-triggered LLM path. It is not an autonomous agent loop and it does not receive tools.

1. The user attaches a text document (or pastes one) and writes an instruction.
2. The server builds a compact index: project list, current project, entry ids/scopes/sections/first 180 characters.
3. It calls `ctx.llm.stream` with the configured model (or the last session model, or the first available chat model).
4. The model must return strict JSON: `reply` plus `operations` (`add`, `update`, `archive`, `merge`).
5. The server validates each operation and returns them to the console. **Nothing is written yet.**
6. The user presses **Apply changes**; the server applies the operations through the same service methods as the memory tools (backups, ids, trust/retention included).

The prompt is conservative: only changes supported by the document or instruction; short atomic entries; return `operations: []` when nothing should change. A malformed response is shown as text with an error and cannot be applied.

The organizer sends the document, the instruction and the memory index to the configured model provider. It is the only network path in the plugin and it is off until the user opens the tab and presses send.

## API and request gate

Routes live under `/api/memory-metabolism`:

| Method | Path | Purpose |
|---|---|---|
| GET | `/status` | counts, budget, project list, config |
| GET | `/entries` | list entries, optional scope/project/status/section |
| GET | `/trace` | recent injection trace |
| POST | `/write` | write one entry |
| POST | `/update` | edit an entry |
| POST | `/feedback` | useful / not_useful / wrong |
| POST | `/approve` | promote a candidate |
| POST | `/archive` | archive an entry |
| POST | `/consolidate` | duplicate report |
| POST | `/import` | legacy import, dry run by default |
| POST | `/assistant` | ask the organizer for proposed operations |
| POST | `/assistant/apply` | apply confirmed operations |
| GET/POST | `/config` | read/update numeric settings and `assistantModel` |

Every request first asks the host's `connection.requestRejection` or `connection.admit`. If the host has no gate, the route falls back to loopback-only. All routes require `x-memory-metabolism: 1`; writes additionally require `application/json` and a same-origin or app-scheme origin.

## Compatibility

- The server half does not hard-inject `webServer` or `webStartup`; those are optional. This is what lets a headless profile load the plugin.
- The client half is a single file. It registers a Settings section through `slots`.
- `peerDependencies` are host packages only. The plugin does not bundle `@deepseek-ai/dsh-*` packages, so pnpm cannot hoist them over the host's own copies.
- Tool names overlap with `dsh-memory-palace`. Do not enable both.

## Failure modes

| Situation | Behavior |
|---|---|
| Host has no request gate | Loopback-only fallback |
| Sidecar lost | Rebuilt with defaults; Markdown untouched |
| LLM unavailable | No LLM calls in the core path; write/read/search still work |
| Project key ambiguous | Falls back to the directory name; console shows the key |
| Concurrent writes | Per-file async lock + atomic write |
| User edits a file | Re-parsed on next read; ids preserved when the comment remains |
| Console request fails | UI shows the error; no partial writes |
| Plugin disabled | Markdown remains readable; no injection or tools |

## Tests

`tests/core.mjs` covers Markdown round-trip, write/read/search, feedback, candidate approval, FSRS decay, BM25, write-gate ordering, project marker resolution and archiving.

The host integration (tools, projection, HTTP gate) needs a real DSH profile. Use a test profile first; the desktop profile is not the place for a first run.