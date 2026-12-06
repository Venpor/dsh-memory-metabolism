# Changelog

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
