# Add Venpor/dsh-memory-metabolism

Adds a local-first Markdown memory plugin for DSH.

- `dsh.bundle` is declared in `package.json`; `cordis.patch.yml` inserts one row.
- Memory is stored as Markdown under a stable data directory; project memory is keyed by a project key, not the session cwd.
- Four scopes: global, project, reference, working.
- Write gate, FSRS-style retention, BM25 + MMR retrieval, duplicate report.
- Settings section: memory list, candidate queue, injection/search trace, numeric settings, legacy import.
- Organize tab: attach a text document or instruction, get proposed add/update/archive/merge operations from the configured DSH model, then apply or discard.
- Server half does not hard-require `webServer`; the console is desktop-only.
- HTTP routes use the host request gate (`connection.requestRejection` / `connection.admit`) and require a custom header.
- Tests: `node tests/core.mjs`, `node tests/api.mjs`.
- Screenshots: `screenshots.json` at the repository root.
- License: MIT, with attribution to dsh-memory-palace for the projection architecture.

The repository is at least one day old before this PR is opened.