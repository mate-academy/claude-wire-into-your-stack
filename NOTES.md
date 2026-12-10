# Notes: wiring Claude Code into this project

## MCP server
I connected the filesystem MCP server as `docs`, limited to `./docs`. That gives Claude a narrow way into `docs/api.md`, which every endpoint change has to update. The permission rule in `.claude/settings.json` pre-approves only `read_text_file` and `list_directory`, so any write through the server still asks first. `.mcp.json` starts the server through `.claude/mcp/docs-server.js`, a small Node launcher that pins the package version and works on Windows, macOS and Linux.

## Skill
`add-api-endpoint` captures the steps every endpoint goes through here: store helper, route with `{ "error": "message" }` and 400/404, mounting in `server.js`, a `node:test` + supertest file, a `docs/api.md` entry, then test and lint. The description starts with "Use when adding or changing an HTTP endpoint" and names the words a request would use (HTTP methods, `/users`, a new resource under `routes/`). It ends with a "Not for" line so it stays quiet on test-only, lint, CI, docs or config changes. A request that didn't name the skill still triggered it.

## Command
`/review-conventions` checks the branch against the 8 project rules and returns a pass/fail table. It's worth a shortcut because it's the same long prompt before every merge. As a command it runs the same way each time, and its `allowed-tools` keep it read-only.

## Hook
A `PreToolUse` hook on `Bash|PowerShell` **prevents** rather than reacts. `.claude/hooks/guard-git-push.js` blocks force pushes and pushes that update `main`/`master`, before they run. I chose this over a formatter because the project has none, and a push can't be undone. The script reads push arguments the way git does: it skips options and their values, skips the remote, and checks only refspecs. A missing destination (`main` or `main:`) counts as the source branch.

## Headless run
I ran `claude -p "/review-conventions"` with `--allowedTools` limited to `git diff`, `git status`, `npm test`, `npm run lint`, `Read`, `Grep` and `Glob`. That means no edits, no general shell, and no push. I also set `--permission-mode default`, `--strict-mcp-config` and `--max-turns 15`. It returned "Ready to merge". Commands outside the list were denied, and Claude fell back to the allowed ones.
