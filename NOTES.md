# NOTES

## Server (MCP)
I connected the official filesystem server (`@modelcontextprotocol/server-filesystem`) at project scope as `docs`, pointed at the `docs/` folder only. It needs no credentials, and it gives Claude the API reference (`docs/api.md`) when it adds or changes an endpoint, without exposing the rest of the repo. The permission rule in `.claude/settings.json` allows only the read-only tools I use: `mcp__docs__read_text_file`, `mcp__docs__list_directory` and `mcp__docs__search_files`. The server's write and move tools are not allowed, so they still ask first. `enabledMcpjsonServers` lets teammates skip the approval prompt for this one server.

## Skill
`express-route-conventions` captures how routes are written in this project: one router per resource mounted in `server.js`, all data through `db/store.js`, `400`/`404` JSON errors in the shape `{ "error": "message" }`, and `node:test` plus `supertest` tests. The description names the exact situation (adding or changing an endpoint or resource in `routes/`, `server.js`, `db/store.js` or `tests/`) and excludes unrelated work, so it fires on route tasks and stays quiet for docs or dependency changes.

## Command
`/review-api [focus]` reviews the branch diff against `main` using the project's seven-point API checklist and reports pass or fail per item. It is worth a shortcut because I would run the same review before every pull request. `$ARGUMENTS` takes an optional focus, and the command is limited to read-only git and file tools through `allowed-tools`.

## Hook
A `PostToolUse` hook with the matcher `Edit|Write|MultiEdit` runs ESLint on a JavaScript file right after Claude edits it. It reacts rather than prevents: if lint fails, it exits with code 2 and prints the errors so Claude fixes them immediately. It skips non-JavaScript files and skips quietly when `node_modules` is not installed yet.

## Headless run
Task: list every endpoint in `routes/`, read-only.

```
claude -p "List every HTTP endpoint defined in routes/ as 'METHOD /path' lines, one per line, nothing else." --allowedTools "Read,Grep,Glob"
```

I allowed only `Read`, `Grep` and `Glob`. The task only reads files, so nothing that writes, runs shell commands or reaches the network is pre-approved, which makes it safe to run unattended.
