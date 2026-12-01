# NOTES

How Claude is wired into this repo, and why.

## Server (MCP)

I connected the **fetch** server (`uvx mcp-server-fetch`) at project scope in `.mcp.json`, so everyone who clones the repo gets it. It fetches a URL and returns the page as markdown. That lets Claude pull in current references (the Express 4 routing and error-handling docs, Node's `node:test` docs, the supertest README) while it works on routes and tests. The server needs no API key, so there are no secrets in `.mcp.json`.

The permission rule in `.claude/settings.json` allows only `mcp__fetch__fetch`, the server's single read-only tool. It does not blanket-allow `mcp__fetch__*`.

## Skill

The skill is `add-resource-route` (`.claude/skills/add-resource-route/SKILL.md`). It captures the job this project repeats most: adding a resource or an endpoint. Doing that properly touches five places in a fixed order: store helpers in `db/store.js`, the router in `routes/`, the mount in `server.js`, tests in `tests/`, and an entry in `docs/api.md`. The skill also writes down the rules that are easy to forget, such as validating `:id` with `parseId` before reading the body, `return`ing every response, the `{ "error": ... }` shape, and avoiding `/:id(\d+)` params, which Express 5 removed. It finishes by running `npm test` and `npm run lint`.

The description starts with the trigger ("Use when adding a new API resource or a new endpoint to this Express course API"), gives the kind of requests people actually type ("add a /products resource", "add DELETE /users/:id"), and ends with what it is *not* for (app config, CI, Claude wiring) so it stays out of unrelated work. To check it, I asked "Add a DELETE /users/:id endpoint" without naming the skill. It fired, and the endpoint came out with store helper, route, tests and docs, with lint and all 10 tests passing. Those app changes were reverted before submitting, because this PR covers only the Claude wiring.

## Command

The command is `/review` (`.claude/commands/review.md`). It reviews the branch against a base branch (`main` by default), checks each changed file against the `CLAUDE.md` conventions, runs `npm run lint` and `npm test`, and reports a ✅/❌ checklist with `file:line` and a one-line fix for each problem, ending with **ready to merge** or **needs changes**.

It's worth a shortcut because I want this same review before every PR, and typing out the checklist each time means items get skipped. It is read-only: the prompt says not to edit files, and `allowed-tools` limits it to `git diff`, `git log`, the two npm scripts, and reading files.

## Hook

The hook is a **PostToolUse** hook in `.claude/settings.json` with the matcher `Edit|MultiEdit|Write`, so it **reacts** after Claude changes a file. It runs `.claude/hooks/lint-fix.js`, which runs `eslint --fix` on the edited file if it is JavaScript that `npm run lint` covers (`server.js`, `routes/`, `db/`, `tests/`). Fixable problems are repaired in place. If errors remain, the hook exits with code 2 and reports ESLint's output to Claude. Because it runs after the edit, it can't block or undo it, and it doesn't guarantee Claude fixes the errors before going on. It makes sure Claude sees them straight away, and `npm run lint` in CI is the real gate. It runs the project's own ESLint through Node rather than `npx`, so it behaves the same on Windows, macOS and Linux.

I chose a reacting hook over a preventing one because the standard is "code always passes lint", and CI enforces the same check. Catching it at edit time is cheaper than a red CI run. To see it fire, I had Claude add `console.log(startTime)` (undeclared) and `if (!!process.env.DEBUG)` to `routes/health.js`. The hook rewrote `!!process.env.DEBUG` to `process.env.DEBUG` itself and reported `'startTime' is not defined (no-undef)` back to Claude. That demo edit has been reverted.

## Headless run

I ran a read-only health check of the repo:

```
claude -p "Run the test suite and lint. If anything fails, summarise each failure with file and line and the likely cause. Do not modify files." \
  --allowedTools "Bash(npm test)" "Bash(npm run lint)" "Read" "Grep" "Glob" \
  --max-turns 10
```

`--allowedTools` pre-approves exactly the two npm scripts plus read-only file tools. There is no `Edit` or `Write`, and no general `Bash`, so the run can't change files or run any other command even if the prompt were ignored. `--max-turns 10` caps how long it can run. It reported all 10 tests passing and the one lint error at `routes/health.js:9:15` (`startTime` not defined). It also noted that no test covers `/health`, which is why the tests missed it.
