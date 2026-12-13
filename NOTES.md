# Notes: Claude Code setup

## Fetch MCP server

The project-scoped `fetch` server (`uvx mcp-server-fetch`, registered in `.mcp.json`) lets Claude pull Express documentation while working on routes, so it can check the real API instead of guessing from memory. The allow rule in `.claude/settings.json` permits only `mcp__fetch__fetch`, so no other tool from that server runs without asking. I used it to read the Express routing guide.

## express-route skill

`.claude/skills/express-route/SKILL.md` captures the route conventions of this repo: one `express.Router()` per resource in `routes/`, data access only through `db/store.js`, validation in the route, errors as `res.status(code).json({ error })` (400 for bad input, 404 for unknown ids), tests with `node:test` + `supertest` using `store.reset()`, and an entry in `docs/api.md` for every endpoint. Its description is worded to say it is for adding or changing an Express route or endpoint in this repo, so it fires on those requests and nothing else. It fired on the first try, on the request "Plan how you would add a DELETE /users/:id endpoint".

## /review-changes command

`.claude/commands/review-changes.md` reviews uncommitted and branch changes against `main` using the project checklist: routes go through `db/store.js`, 400 with a clear error for invalid input, 404 for unknown ids, tests not edited, and `npm test` and `npm run lint` pass. It is worth a shortcut because it is a review I would otherwise retype or skip before every merge. `$ARGUMENTS` adds an optional extra focus, for example `/review-changes error messages`.

## PreToolUse hook on Edit|Write

The hook in `.claude/settings.json` runs `.claude/hooks/protect-tests.js` before every Edit or Write. If the target file is inside `tests/` (either `/` or `\` separators), it prints "Tests are the spec here: don't edit files in tests/." and exits with code 2, which blocks the call. Because the tests are the spec, Claude should change the code to match them, not the other way round. It blocked my test edit.

## Headless run

`claude -p "Run npm test..." --allowedTools "Bash(npm test:*)" "Read"` runs Claude non-interactively. Only those two tools are allowed because a headless run has nobody to approve prompts, so it needs exactly what the job requires: running the test suite and reading files to explain a failure. Nothing can edit files or run other commands. Result:

```
All 5 tests passed and none failed, were skipped or were cancelled.
They cover the `/users` routes: list, create, update (PUT), and 404 on a missing user for GET by id and PUT.
The run took about 0.5s.
```
