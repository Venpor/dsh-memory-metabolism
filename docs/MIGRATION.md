# Migrating from dsh-memory-palace

Both plugins register the same tool names. Running them at the same time will produce duplicate tool registrations and two injection paths. Migrate once, then remove the old plugin.

## Before you start

Back up the profile's three files:

```text
<profile>/package.json
<profile>/pnpm-lock.yaml
<profile>/cordis.patch.yml
```

Also copy `~/.deepseek-harness/MEMORY.md` and the workspace `.deepseek-harness/MEMORY.md` somewhere safe. The import does not delete the originals, but a second copy is cheap.

## Dry run

1. Install `dsh-memory-metabolism` into a test profile.
2. Open **Settings → 记忆代谢 → 设置 → 从旧记忆导入**.
3. Press **Dry run**.
4. Check the report: source count, importable entries, duplicate count, and the preview list.

The dry run reads:

- `~/.deepseek-harness/MEMORY.md`
- `<cwd>/.deepseek-harness/MEMORY.md`
- `<cwd>/.deepseek-harness/memory/MEMORY.md`
- `<cwd>/.workbuddy/memory/MEMORY.md`
- `<cwd>/.codebuddy/memory/MEMORY.md`

## Apply

1. Disable or remove `dsh-memory-palace` from the profile:

   ```sh
   dsh plugin --profile <name> remove dsh-memory-palace
   ```

   Removing the package does not delete `~/.deepseek-harness` or workspace memory.

2. Restart DSH.
3. Install this plugin in the same profile.
4. Open the console, run **执行导入**.
5. Verify:
   - the total count is close to the dry-run count;
   - search returns a few known facts;
   - the current project key is correct;
   - no duplicate groups appear for obvious duplicates.

## What is imported

- Long-term entries from the legacy `MEMORY.md` files, with their section headings.
- Duplicate text within the same target is skipped.
- Daily logs are not imported. They remain on disk as evidence; this plugin does not read them automatically.
- The legacy persona/conventions are not imported automatically. Copy `~/.agents/AGENTS.md` to `<dataDir>/persona.md` yourself if you want the console to show it.

## Rollback

1. Remove this plugin from the profile.
2. Restore the three backed-up profile files.
3. Reinstall `dsh-memory-palace`.
4. Restart DSH.

The original `~/.deepseek-harness/MEMORY.md` and workspace files are untouched by the import, so the old plugin sees them again.

## After migration

- The new store lives at `~/.dsh/memory-metabolism`.
- Keep the old files for one or two weeks.
- If you edit a memory entry by hand, keep its hidden id comment; otherwise the next parse assigns a new id and the old metadata becomes orphaned.
