# Security

dsh-memory-metabolism stores personal memory and local chat logs under the data directory you choose. There is no telemetry or analytics. The optional chat assistant sends the current message, recent history, a compact memory summary and attached text to the configured DSH model provider.

## Reporting

Open a private security advisory on GitHub, or email the maintainer listed in the repository profile. Do not include memory contents in a public issue.

## Scope

- HTTP routes are loopback-only by default and pass the host request gate when one exists.
- The optional memory chat sends only when the user sends a message. It cannot call filesystem, shell, network or main-session tools; its fixed tool list is limited to memory search/read/status/consolidate/apply. Do not paste credentials into chat.
- Writes require a custom header, JSON content type and same-origin check.
- Archiving is soft; nothing is deleted by the plugin.
- Do not store credentials, tokens or passwords in memory. The console does not redact them.