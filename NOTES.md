# NOTES: wiring Claude into the course API

## Server (MCP)
The official filesystem server (`docs` in `.mcp.json`, version pinned), limited to `./docs`, so Claude can read the API reference. It needs no credentials. `permissions.allow` covers only `read_text_file`, `list_directory` and `search_files`; the writing tools are denied.

## Skill
`express-route` captures how an endpoint is built here: store helper first, validation and `{ "error": "message" }` in the route, status codes, tests and `docs/api.md`. The description names the actions ("add, extend or modify a route, endpoint or resource") and the HTTP verbs so it fires on endpoint work, and excludes general questions about the code.

## Command
`/review-route $ARGUMENTS` reviews one route file against the project checklist and reports PASS or FAIL with `file:line`. It is read-only, and saves retyping the same checklist on every change.

## Hook
`PostToolUse` on `Write|Edit` runs `.claude/hooks/lint.js`, which lints the edited `.js` file. It reacts rather than prevents: the file is already written, and exit code 2 sends the ESLint errors back to Claude to fix.

## Headless run
The task and its scope:

```
claude -p "Check that docs/api.md matches routes/ and list any mismatches" --allowedTools "Read,Grep,Glob"
```

Only reading and searching are pre-approved, so it cannot edit files or run commands.

## What was checked
The hook script was run directly: it returns exit code 2 for a file with an unused variable and 0 for a clean file. Both JSON files parse. The server, the skill, the command, the hook inside a session and the headless run have not been verified yet.
