# Security

dsh-memory-metabolism stores personal memory in plain Markdown under the data directory you choose. There is no network transport, telemetry or analytics.

## Reporting

Open a private security advisory on GitHub, or email the maintainer listed in the repository profile. Do not include memory contents in a public issue.

## Scope

- HTTP routes are loopback-only by default and pass the host request gate when one exists.
- The optional Organize tab sends the attached document, instruction and memory index to the configured DSH model provider, only when the user presses send. Do not paste credentials into it.
- Writes require a custom header, JSON content type and same-origin check.
- Archiving is soft; nothing is deleted by the plugin.
- Do not store credentials, tokens or passwords in memory. The console does not redact them.