# NOTES: how Claude is wired into this repo

## Server (MCP)
I connected the credential-free [fetch server](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch) (`uvx mcp-server-fetch`) at project scope, so it's committed in `.mcp.json` and every teammate gets it after approving it once. It's useful here because working on the routes keeps needing the Express 4 and Node docs, and Claude can now read them directly. For example, I used it to check how `res.status()` chains with `res.json()` while writing the route skill. The permission rule in `.claude/settings.json` allows only `mcp__fetch__fetch`, the server's single read-only tool, and doesn't blanket-allow the whole `mcp__fetch` server. No secrets are needed

## Skill
`.claude/skills/add-resource-route` captures the project's recipe for a new endpoint: store helpers in `db/store.js`, one router per resource mounted in `server.js`, `400`/`404` with `{ "error": "message" }`, supertest tests that call `store.reset()`, and a `docs/api.md` entry. The description says when to use it ("adding a new HTTP endpoint or a new resource"), gives real request phrasings ("add DELETE /users/:id", "add a /posts endpoint"), and says when not to use it (changes to tests, docs or lint config on their own), so it doesn't fire on unrelated edits. I confirmed it by asking "I need a DELETE /users/:id endpoint" without naming the skill, and Claude loaded `add-resource-route` on its own

## Command
`/review-changes [base-ref or path]` reviews the branch diff against the checklist in `CLAUDE.md`, runs `npm test` and `npm run lint`, and reports each item as ✅/❌ with `file:line`. It's worth a shortcut because I run this same review before every PR, and saving it keeps the checklist and output format the same every time. Its `allowed-tools` are limited to git diff/log, the two npm scripts and Read, so it can't edit anything. I ran it once with `/review-changes c63404c` and it flagged real gaps in the existing code (e.g. `PUT` validation is looser than `POST`, and there's no test for the `400` branches)

## Hook
A **PostToolUse** hook with matcher `Edit|Write` runs `.claude/hooks/eslint-fix.js`. It **reacts** after an edit and doesn't prevent it: it runs `eslint --fix --max-warnings 0` on the edited `.js` file and, if problems remain, exits with code 2 so the ESLint output goes back to Claude to fix. It skips files that aren't JS and `node_modules`, and stays quiet on a fresh clone before `npm install`. I triggered it on purpose by having Claude append an unused variable to `routes/health.js`, and the hook reported the `no-unused-vars` warning straight back

## Headless run
```sh
claude -p "Run the tests and the linter and summarise any failures with file:line. If everything passes, say so in one line per check." \
  --allowedTools "Bash(npm test)" "Bash(npm run lint)" "Read"
```
It reported tests 5/5 and lint clean. I allowed only the two exact npm commands and `Read`. With no Edit/Write and no other Bash, an unattended run can check the repo but can't change files or run anything else, so it's safe to put in CI or a cron
