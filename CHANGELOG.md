# Changelog

## 0.2.7

- The background organizer is opt-in now (`autoOrganize` defaults to `false`). With the default config the plugin subscribes to no session events at all: it only runs when a `memory_*` tool is called.
- Removed the current-project tag from the workbench header, the memory panel footer and the chat list. The project key still scopes memory, but no screen claims which workspace you are in.
- Added the About block (version, GitHub, npm, Star) to the workbench settings drawer, next to the existing settings-console About tab.
- The Star line is one short sentence now, in a 10px hint style; the internal "no popups, settings-only" note is gone.

## 0.2.6

- Added a passive About tab to the settings console: version, repository, npm and license links, plus one GitHub Star entry. It renders only when the tab is opened; there are no startup popups, reminders or automatic prompts.
- Documented the algorithm and its tradeoffs in README.md and README.zh.md: write-gate weights and thresholds, near-duplicate merge, cross-session candidate consolidation, FSRS retention, BM25 + MMR retrieval, reference chunking and the bounded-context rationale. docs/DETAIL.md now lists the exact write-gate weights.

## 0.2.5

- Reference documents are a first-class library: one file per name under `reference/`, a workbench panel with size/updated/preview/open, raw-document chunk search, and a dedicated read route. Reference bodies stay out of the injection budget; only names appear in the memory index.
- `memory_search` now accepts `scope` and includes reference snippets by default. `scope=global` and `scope=project` no longer leak the other scope; `scope=all` still spans projects and reference.
- `memory_write` accepts `name` for reference documents; `memory_read` already supported the reference scope.
- Candidates consolidate through memory strength, not an evidence counter: near-duplicate writes merge into one entry, cross-session rehearsals raise FSRS stability `S` via `review`, and `S >= consolidateStability` (default 9) promotes the candidate. Repeats in the same session do not count; explicit writes and manual approval still promote immediately.
- Added `mergeSimilarity` (default 0.8) and `consolidateStability` (default 9) settings.
- Fixed the workbench crash from a stale `setMemProject` call and the settings console's missing filtered lists/action handlers. Added a Reference tab to the settings console and a reference overview card/panel to the workbench; the injection display now shows global resident usage only.
- Opening a known folder now reuses the existing Explorer window and brings it to the foreground instead of stacking another copy behind the app. The foreground step falls back to a short Alt tap because Windows blocks background processes from stealing focus.

## 0.2.4

- Made file-entry opening await the Explorer spawn, use the absolute Windows explorer path, and report success/failure in the UI.
- Added a copy-data-path fallback and made the injection card distinguish injected scope from all-project character totals.

## 0.2.3

- Fixed candidate and fading entries being injected/previewed as if active; only active entries enter projections and status chars.
- Fixed context projection removing deleted lines after active filtering.

## 0.2.2

- Fixed archived entries being eligible for search/retrieval.
- Fixed the identity prompt still describing project memory as a central project-key shard.
- Injection trace now records the actual projected character count.
- Auto-organizer now reads assistant/tool content nested under `message.content` and records an idle diagnostic state at registration.

## 0.2.1

- Added a turn/end background organizer with daily logs and write-gate candidates.
- Added a diagnostics drawer with read-only injection preview, recent injections, organizer state and recent errors.

- Project memory now lives in `<project>/.deepseek-harness/MEMORY.md`; `project.json` and the root registry handle identity and collisions.
- Legacy central project shards are merged into the local file on first registration, with backups.

- File entries in settings open known memory/persona/convention/log paths in the OS file manager; arbitrary paths are rejected.
- Entries can be reclassified between user-level and project-level; user-level entries are no-forget by default.
- Persona and convention projections are labeled user-maintained rather than read-only.

- Main pane is now the memory workbench: a searchable memory list with direct useful/approve/archive actions.
- The assistant is a collapsible right sidebar instead of the main chat surface.
- Retrieval now calls recordUse, reinforcing lastUsed, useCount and FSRS stability on real searches.

## 0.2.0

- Full-page sidebar/main memory workbench with overview cards and a metabolism flow.
- Independent chat threads with new, switch, rename, fork and delete.
- Restricted in-plugin memory assistant with five memory tools and SSE streaming.
- Chat settings for model, history budget, tool rounds and document limit.
- Theme-aware base surfaces plus a fixed cyan/yellow/purple/green/red display palette.
- Organizer drawer for candidates, duplicate reports and an "ask the assistant" handoff.
- Removed the old one-shot organizer endpoints and settings tab.
- Added chat store, tools and agent tests; updated screenshots and docs.

## 0.1.0

- First public shape: Markdown store, global/project/reference scopes, project-key resolution.
- Write gate, FSRS-style retention, BM25 + MMR retrieval, duplicate report.
- Memory console: memory list, candidates, injection trace, settings, legacy import.
- Host request gate and loopback fallback for HTTP routes.
- Server half works without `webServer`; console is desktop-only.
