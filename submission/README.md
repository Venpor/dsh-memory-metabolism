# Publishing checklist

1. Create the public repository `Venpor/dsh-memory-metabolism`.
2. Push `main`; add topics `dsh`, `dsh-plugin`, `memory`, `markdown`, `local-first`.
3. Optional: `npm publish --access public`. The package `repository` field already points at the repo.
4. Wait until the repository is at least 24 hours old.
5. Copy `awesome-entry.yml` to `data/plugins/Venpor__dsh-memory-metabolism.yml` in a fork of `awesome-dsh-plugin/awesome-dsh-plugin`.
6. Open a PR with the title and body from `PR.md`.
7. Do not edit the generated READMEs; one entry file is the entire submission.
8. If the PR gets `held: author`, push fixes to the same branch and leave one comment. Do not spam empty commits.
9. After merge, the storefront reads `screenshots.json` and the icon from the repository.
