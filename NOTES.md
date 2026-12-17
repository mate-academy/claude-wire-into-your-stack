# Notes: wiring Claude into the Course API

## Server

I connected the official filesystem MCP server (`@modelcontextprotocol/server-filesystem`) at project scope, limited to `./docs`. `docs/api.md` is the API reference, and it must stay in sync with `routes/`. The server lets Claude read it as a tool. The server needs no credentials, so `.mcp.json` holds no secret. The permission rule allows only `mcp__docs__read_text_file`. The server also has write tools (`write_file`, `edit_file`, `move_file`), and those still ask for approval. The entry starts the server with plain `npx`, not `cmd /c npx`, so the same config works on Windows, macOS and Linux.

## Skill

The `add-endpoint` skill captures how this project adds or changes an endpoint: a store function in `db/store.js`, a router in `routes/`, validation in the route with `400`/`404` and the exact `{ "error": "message" }` body, a mount in `server.js`, supertest tests with `store.reset()`, an entry in `docs/api.md`, then `npm test` and `npm run lint`. The description names the trigger (add, change or remove an HTTP endpoint in this Express API), gives example requests, and lists what is out of scope: explaining code, lint/CI/config changes, docs-only edits. I tested it with four headless prompts that did not name the skill. It fired on "Add a DELETE /users/:id endpoint" and "POST /users should reject an email without an @ sign". It did not fire on a question about the health endpoint or an ESLint config change.

## Command

`/review [base-ref]` does a read-only review of the branch diff (default base `main`, uncommitted work included) against the project checklist from `CLAUDE.md`. It returns a verdict, `file:line` findings with fixes, and pass/fail/n/a for each checklist item. It is worth a shortcut because it belongs before every commit and PR, and a consistent checklist catches the same faults every time. In a test, it found all three faults I planted (state in the route, a plain-text 404, no test or docs).

## Hook

A PostToolUse hook with matcher `Edit|Write` runs `.claude/hooks/lint-edited.js`. The hook reacts, it does not prevent: it lints a file only after the edit is on disk. It runs `eslint --fix` on the edited `.js` file. If errors are still left, it exits with code 2, which sends them back to Claude to fix. CI fails the PR on lint errors, so the hook enforces the same rule while Claude edits. It needs `npm ci` first. Without ESLint it prints a warning and does not block.

## Headless run

I ran `/review main` headless:

```
MSYS_NO_PATHCONV=1 claude -p "/review main" \
  --allowedTools "Skill(review)" "Bash(git diff:*)" "Bash(git status:*)" Read Grep Glob \
  --max-turns 15 --output-format json < /dev/null
```

It can start only the `review` skill, run only `git diff` and `git status`, and read files. It cannot edit, write, push, run `npm`, use PowerShell, the web or MCP tools, and `--max-turns` limits the run. The JSON output showed zero permission denials, so the set was enough. The verdict was "ready". `MSYS_NO_PATHCONV=1` is needed in Git Bash, which otherwise rewrites `/review` into a file path.
