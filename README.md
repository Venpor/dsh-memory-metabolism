# dsh-memory-metabolism

[![npm version](https://img.shields.io/npm/v/dsh-memory-metabolism)](https://www.npmjs.com/package/dsh-memory-metabolism)
[![license](https://img.shields.io/npm/l/dsh-memory-metabolism)](LICENSE)

![Memory workbench](assets/screenshots/05-memory-workbench.png)

*Demo data; screenshots may lag the current build.*

Local-first Markdown memory for DeepSeek Harness, scoped to each project.

A memory plugin for DeepSeek Harness. Long-term memory is plain Markdown on disk, a bounded projection is injected at the start of every step, and the plugin ships a full-page workbench plus a chat assistant that runs inside the plugin instead of a DSH session.

Global memory is shared across projects; project memory is `<project>/.deepseek-harness/MEMORY.md`, so it follows the directory it belongs to. Reference documents are a separate library: one file per document, searched by name, body read on demand and never injected. That is the alternative to a central per-project bucket or a database: the files are the store, and they stay readable outside DSH.

Status: 0.2.7, pre-1.0. Storage layout and configuration keys can still change between minor versions. The store is plain Markdown, so copying the data directory before an upgrade is enough.

## Table of Contents

- [Features](#features)
- [Install](#install)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [How it works](#how-it-works)
- [Storage and scopes](#storage-and-scopes)
- [Limitations](#limitations)
- [FAQ](#faq)
- [Security and privacy](#security-and-privacy)
- [API](#api)
- [Migration from dsh-memory-palace](#migration-from-dsh-memory-palace)
- [Maintainers](#maintainers)
- [Thanks](#thanks)
- [Contributing](#contributing)
- [License](#license)

## Features

- **Markdown store.** Entries are lines with hidden ids, so `git diff` shows what the agent remembered and you can edit or delete a line by hand.
- **Project-scoped memory.** Project memory lives in the project, and the key follows the directory instead of a central bucket.
- **Bounded injection.** Each projected file is clipped to `maxInjectionChars`; reference bodies are never injected.
- **Full-page workbench.** Overview cards, the memory flow, direct search and actions, plus a collapsible assistant sidebar.
- **Auditable writes.** A write gate with visible weights, near-duplicate merging, cross-session candidate consolidation and FSRS-style retention; archive instead of delete.
- **Safe by default.** The assistant has six memory tools and no filesystem, shell, network or main-chat access; the organizer is off until enabled, and with the default config the plugin subscribes to no session events.

## Install

```sh
dsh plugin add dsh-memory-metabolism
```

Or from a local checkout:

```sh
dsh plugin add D:/path/to/plugin-memory-metabolism
```

Requires DSH 0.2.2-rc.5 or newer. Restart DSH after installing so the host routes and the sidebar entry load.

Do not enable this plugin together with `dsh-memory-palace`: both register `memory_*` host tools and both inject memory. Stop one before starting the other.

Updating: install the new version the same way. An upgrade does not touch the data directory; copy it first if you want a rollback point.

## Quick Start

Prerequisites: DSH 0.2.2-rc.5+, this plugin installed, and DSH restarted once after the install.

1. Open **Settings -> Memory metabolism**. The data directory should read `~/.dsh/memory-metabolism`.
2. Click **Memory metabolism** in the left sidebar. The workbench opens with counts, the metabolism flow and a memory list.
3. In a session, ask for one decision to be remembered: *Remember that the release check runs `node tests/core.mjs` before any merge.*
4. Check the tool chip in the session, then open the workbench. The entry is listed with a status (`active` or `candidate`), a gate score and its retention.
5. Ask about it later: *What is the release check for this project?* The agent calls `memory_search` with the current project, global memory and reference snippets in scope.
6. Open **Organize** to scan candidates and near-duplicates, then approve or archive from the same list.

Expected result: a new line in `MEMORY.md` (global or project) and a matching entry in the workbench. If the entry is a candidate, it is stored but not injected until it is approved or rehearsed in a second session.

Memory is injected as Markdown at the start of a step, so the agent sees it without a tool call. Reference documents are the exception: only their names are injected, and the agent has to search or read them.

## Configuration

| Key | Default | Meaning |
| --- | --- | --- |
| `dataDir` | `~/.dsh/memory-metabolism` | Global, reference, archive and chat directory |
| `projectStorage` | `local` | `local`: memory in the project; `central`: legacy central shard |
| `projectMap` | `[]` | Prefix or regular-expression rules for the project key |
| `maxInjectionChars` | `6000` | Per-file injection budget |
| `retrieveTopK` | `8` | Retrieval depth |
| `writeThreshold` | `0.65` | Direct-write threshold |
| `candidateThreshold` | `0.45` | Candidate threshold |
| `mergeSimilarity` | `0.8` | Near-duplicate merge threshold (Jaccard) |
| `consolidateStability` | `9` | Candidate promotion threshold (FSRS `S`) |
| `staleDays` | `30` | Console fading window (display only) |
| `archiveRetrievability` | `0.2` | Archive threshold |
| `globalNoForget` | `true` | Global entries are pinned and do not fade |
| `autoOrganize` | `false` | Opt-in background organizer |
| `autoOrganizeModel` | empty | Organizer model; empty falls back to `assistantModel` |
| `autoOrganizeDelayMs` | `2500` | Quiet period before the organizer runs |
| `autoOrganizeMaxChars` | `12000` | Transcript characters sent to the organizer |
| `autoOrganizeMinChars` | `40` | Shorter requests are skipped |
| `assistantModel` | empty | Chat model; empty uses the last session model, then the first available |
| `assistantMaxInputChars` | `120000` | Chat attachment limit |
| `chatHistoryChars` | `24000` | Prior chat text sent back to the model |
| `chatMaxRounds` | `6` | Tool rounds per chat turn |

Configuration lives in `<dataDir>/config.json`:

```json
{
  "dataDir": "~/.dsh/memory-metabolism",
  "writeThreshold": 0.65,
  "candidateThreshold": 0.45,
  "maxInjectionChars": 6000,
  "autoOrganize": false
}
```

These values are examples of the file's shape, not a complete file. The thresholds, injection budget, retrieval depth and chat limits are editable from the settings drawer and the settings console; the rest is set in the plugin config.

`enabled` and `autoProject` are declared in the plugin schema but not consulted by the 0.2.7 runtime. Disable the plugin in the profile instead of setting them.

## How it works

The goal is not to store more. It is to keep a small set of entries that can be audited, and to show the arithmetic behind every decision. Each mechanism below lists its trade-off.

### Write gate

Every automatic proposal is scored before it can become memory:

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

| Feature | Source in 0.2.x |
| --- | --- |
| explicit | the caller marked the write explicit |
| durability | requested importance |
| consequence | requested importance |
| novelty | `1 - max Jaccard similarity` to existing entries |
| recurrence | entries at Jaccard >= 0.45, divided by 3, capped at 1 |
| actionability | imperative or decision wording |
| sourceTrust | user 1.0, tool 0.8, system 0.7, model 0.45 |
| scopeFit | global/project/reference 1.0, working 0.3 |

`p >= 0.65` writes an active entry; `0.45 <= p < 0.65` writes a candidate; below that an automatic proposal is dropped. Explicit writes are never dropped, even below the candidate threshold. The organizer sets `forceCandidate`, so its proposals are always candidates and always wait for a second session.

Three caveats:

- `durability` and `consequence` both read the caller's `importance`, so importance carries a combined weight of 3.0 (1.8 + 1.2). They stay separate features so the definitions can diverge later; today they do not.
- The weights are hand-set. Feedback updates the entry's trust and retention, not the gate. `docs/BENCHMARK.md` explicitly says not to call the gate learned.
- `source` is chosen by the call site, not by who really asked: a host `memory_write` call is recorded as `source: user` even when a model initiated it. Only the in-plugin assistant and the organizer reach the model-trust path.

*Trade-off:* a deliberate write always lands, so the gate cannot stop a model that decides to write on its own; it only filters bulk automatic proposals.

### Near-duplicate merge

Before appending, the closest entry is compared by Jaccard token similarity. At or above `mergeSimilarity` (0.8) the observation is folded into the existing line. The longer text replaces the old one only when it adds more tokens than it loses; importance becomes the maximum of both; the merge count is recorded.

*Trade-off:* Jaccard is lexical. Two paraphrases that share few tokens stay separate entries, and the duplicate report (threshold 0.72) is the only place you will notice.

### Candidate consolidation

A first automatic proposal becomes a candidate: stored and auditable, but not injected and not returned by normal search. Each independent session that proposes it again is a rehearsal:

```text
S0 = 3
review(entry, 3): S = S * 1.8
S = 3 -> 5.4 -> 9.72
```

When `S >= consolidateStability` (9, about two cross-session rehearsals) the candidate becomes active. Repeats inside one session do not count. An explicit remember or a manual approval promotes immediately, and an explicit write that merges into a candidate promotes it too.

*Trade-off:* one long session that keeps returning to the same point still will not promote it. This is the behavior most likely to look like a bug.

### Retention

```text
R(t) = 1 / (1 + elapsedDays / (9 * S))
```

`S` grows on successful use (rating 2: x1.15, 3: x1.8, 4: x2.4) and shrinks on wrong (x0.45); `D` tracks difficulty. An entry becomes `fading` when `R < archiveRetrievability` (0.2) and importance is below 0.65, then moves to `archive/YYYY-MM-DD.md`. Nothing is deleted. Global entries are pinned and do not fade while `globalNoForget` is true.

*Trade-off:* `staleDays` is a console label, not the archive trigger; the trigger is retrievability. An entry with high importance stays active indefinitely even if it is never used.

### Retrieval

BM25 over Latin words and CJK bigrams, then:

```text
0.50 * relevance + 0.15 * retention + 0.15 * importance
  + 0.10 * trust + 0.10 * pinned
```

MMR (`lambda = 0.72`) removes near-duplicates from the final set. Candidates, archived, disputed and excluded entries are filtered out. A successful retrieval calls `recordUse`, which raises `lastUsed`, `useCount` and `S`.

*Trade-off:* candidates and archived entries are invisible to search by design, so the console or `memory_read` with a status filter is the only way to inspect them. No embeddings means synonyms and paraphrases can miss.

### Reference documents

One file per name under `reference/`, chunked by heading (about 900 characters) and searched with the same BM25 scorer. Matching chunks are appended after memory results; the body is never injected. `reference_read` returns the full text on demand.

*Trade-off:* the model sees document names in the index, not their content, so it has to decide to search or read. A document nobody asks about is effectively invisible.

### Context injection

- The system-prompt section is constant: scopes, tools and write rules. It never contains a project key, so the prompt prefix stays stable.
- Dynamic content is projected at `agent/pre-step` as a user message: persona (optional), conventions (optional), global memory, current project memory and a project/reference index.
- The projection is deduplicated by heading, so editing a file does not inject a second copy of the same identity. Compaction removes it and the next step re-injects the current version.
- Each projected file is clipped to `maxInjectionChars`. There is no global cap: several files can exceed 6000 characters in total. The workbench card reports global resident usage; the diagnostics drawer reports the real projection.

*Trade-off:* the projection is a user message, not a system message, so it is visible in the conversation history. That is what makes the injection auditable and lets it survive compaction; the cost is that a large memory shows up as a large user message.

## Storage and scopes

### Scopes

- `global`: cross-project preferences, hard constraints and long-lived facts. Pinned by default and not faded while `globalNoForget` is true.
- `project`: decisions and pitfalls for one project key, stored in that project.
- `reference`: long documents and manuals, one file per name. The body is not injected; default retrieval returns snippets, and `reference_read` returns the full text.
- `working`: short-lived notes that are not injected as long-term memory.

### Project key

Resolution order:

1. A `.dsh-project` or `.memory-metabolism-project` marker file.
2. The first matching `projectMap` prefix or regular expression.
3. The git root directory name.
4. The current directory name.

The key is metadata, not a bucket: memory lives at `<project>/.deepseek-harness/MEMORY.md` and follows the directory. If two different roots claim the same key, the second gets a hash suffix instead of sharing memory.

### Data layout

```text
~/.dsh/memory-metabolism/
  global/MEMORY.md
  reference/<name>.md
  archive/YYYY-MM-DD.md
  backups/
  config.json
  meta/index.json          # stability, difficulty, trust, status (a cache)
  meta/trace.json          # last 50 injection traces
  meta/projects.json       # project root registry
  meta/feedback.jsonl      # append-only
  chats/index.json
  chats/<id>.json

<project>/.deepseek-harness/
  MEMORY.md
  project.json
  memory/YYYY-MM-DD.md     # daily evidence (import and organizer)
```

Each entry is a Markdown bullet with a hidden id comment. The id survives text edits; deleting the comment assigns a new id and orphans the old metadata. Every write copies the previous file to `backups/`.

## Limitations

1. **Recall is lexical.** Synonyms and paraphrases can miss, and Jaccard merge cannot see meaning. This is the main argument for embeddings, and the main reason this release does not have them.
2. **No global injection cap.** The budget is per file; several files can exceed it.
3. **A single long session cannot promote a candidate.** By design, but it reads as a bug the first time.
4. **Trust is call-site trust.** A model-initiated `memory_write` is recorded as user-sourced.
5. **`durability` and `consequence` are the same input today.** Importance is effectively double-weighted.
6. **The sidecar is a cache.** Delete `meta/index.json` and retention history restarts.
7. **No redaction and no encryption.** Anything written is plain text for anyone who can read the directory.
8. **No published benchmark numbers.** `docs/BENCHMARK.md` defines the metrics and method; the replay harness does not exist yet.
9. **Local only.** No sync, no multi-device, no cross-machine conflict resolution.
10. **The workbench is desktop-only**; the HTTP half is optional and works without it.

## FAQ

**Does it modify memory files I already have?**
Not on install. The legacy import is dry-run by default and never edits the source files; normal writes go only to the chosen data directory and the current project's `.deepseek-harness/MEMORY.md`, with a backup before each write.

**Where is my memory stored, and how do I back it up?**
`~/.dsh/memory-metabolism` plus each project's `.deepseek-harness/MEMORY.md` and `project.json`. Copy both to move or back up; there is no database export step.

**Why is my note not injected?**
Check its status in the workbench. Candidates, fading, archived and disputed entries are not injected. A project entry also needs the session to resolve the same project key.

**Why did nothing become active after one session?**
Automatic proposals start as candidates and need a second independent session, or explicit approval, to become active. Use `memory_write` deliberately, or approve in the console.

**Can it run next to dsh-memory-palace?**
No. Both register the same `memory_*` tool names and both inject memory. Disable one before enabling the other; `docs/MIGRATION.md` covers the switch.

**How do I turn it off?**
Disable the plugin in the DSH profile. Setting `enabled: false` in the config has no effect in 0.2.7.

## Security and privacy

- Memory, chat logs and metadata stay under the data directory you choose.
- The workbench sends the current message, recent chat history, a compact memory summary and attached text to the configured DSH model.
- With `autoOrganize` enabled, the settled request transcript is also sent to the organizer model and written as a daily log under `.deepseek-harness/memory/`. Disable it if transcripts contain secrets.
- The assistant has exactly six memory tools: no filesystem, no shell, no network and no main-chat access. Its executor does not import `fs` or `child_process`.
- HTTP routes require the `x-memory-metabolism` header and pass the host request gate when one exists; without a gate they are loopback-only.
- No redaction: do not paste credentials, tokens or passwords into memory or chat.

## API

### Host tools

| Tool | Arguments | Effect |
| --- | --- | --- |
| `memory_write` | `content`, `scope` (global/project/reference/working), `section`, `project`, `name` (reference), `type`, `importance` 0..1 | Scores and writes one entry; always explicit; returns the entry and the gate score |
| `memory_read` | `scope`, `project`, `section`, `status`, `limit` | Lists entries; reference documents are not entries |
| `memory_search` | `query`, `limit`, `scope` | Ranked results; default scope is current project + global + reference; `all` spans projects |
| `memory_feedback` | `id`, `signal` (useful / not_useful / wrong) | Updates trust and stability |
| `memory_status` | none | Counts, current project, budgets, config |
| `memory_update` | `id`, `text`, `section` | Edits in place, keeps the id, writes a backup |
| `memory_archive` | `id` | Moves the entry to `archive/YYYY-MM-DD.md` |
| `memory_consolidate` | none | Duplicate report only, no edits |
| `memory_import` | `dryRun` (default true), `cwd` | Legacy import; writes only with `dryRun: false` |

Outputs are `{ ok, message, ... }`; failures set `ok: false` and put the reason in `message`.

### Assistant

Six tools: `memory_search`, `memory_read`, `memory_status`, `memory_consolidate`, `memory_apply`, `reference_read`. The assistant has `memory_apply` instead of `memory_write`, so an add below the write threshold lands as a candidate. It streams over SSE with tool chips and a stop button; one turn per thread at a time, and a second request gets 409.

### HTTP

Routes live under `/api/memory-metabolism` and require the `x-memory-metabolism: 1` header; writes additionally require JSON and a same-origin origin. The full route table is in [`docs/DETAIL.md`](docs/DETAIL.md).

## Migration from dsh-memory-palace

Legacy import reads `~/.deepseek-harness/MEMORY.md` and the workspace `.deepseek-harness`, `.workbuddy` and `.codebuddy` stores without modifying the source files. Use **Settings -> Memory metabolism -> Legacy import**; it writes a dry-run report by default. Backup and rollback steps are in [`docs/MIGRATION.md`](docs/MIGRATION.md).

## Maintainers

- [Venpor](https://github.com/Venpor)

## Thanks

- dsh-memory-palace by lovezi0 (MIT): prompt-injection and projection architecture.
- dsh-github-flow: the full-page sidebar/main slot pattern.

## Contributing

Issues and PRs are welcome at <https://github.com/Venpor/dsh-memory-metabolism/issues>.

Before opening a PR, run the tests and `npm pack --dry-run`:

```sh
node tests/algorithm.mjs && node tests/core.mjs && node tests/api.mjs
node tests/chat-store.mjs && node tests/chat-tools.mjs && node tests/chat-agent.mjs && node tests/organizer.mjs
npm pack --dry-run
```

`tests/core.mjs` covers the Markdown round-trip, write/read/search, feedback, candidate approval, retention decay, BM25, gate ordering, project marker resolution and archiving. The chat tests use an injected host kit and need no live DSH; host integration needs a real test profile.

Storage-format changes need a migration note in `CHANGELOG.md` and a backup path the test suite covers.

## License

MIT, copyright (c) 2026 Venpor. See [LICENSE](LICENSE).
