# NOTES

*Set up by Claude at my request. Every check below was run for real on my Mac, in a fresh clone of this branch, unless stated otherwise.*

## Server (MCP)

`.mcp.json` connects the credential-free **filesystem** server (`@modelcontextprotocol/server-filesystem`) at project scope, limited to `./docs`. The API reference lives in `docs/api.md`, so this lets Claude check what an endpoint is documented to do while it edits routes, and keep the two in sync. `permissions.allow` only lets through the read-only tools I use: `mcp__docs__read_text_file`, `mcp__docs__read_multiple_files`, `mcp__docs__list_directory` and `mcp__docs__search_files`. `write_file`, `edit_file` and `move_file` still ask first. `/mcp` shows `docs` connected with a green tick, and the server was used to read `docs/api.md` and compare it with `routes/health.js` and `routes/users.js`. They match. That check ran from a small test client rather than from inside a chat.

## Skill

`.claude/skills/add-endpoint/SKILL.md` captures how endpoints are added here: store helper first, handler in `routes/`, `400` / `404` with `{ "error": ... }`, supertest tests with `store.reset()`, `docs/api.md` updated, then `npm test` and `npm run lint`. The description names the trigger in the words people actually use ("add a DELETE /users/:id", "add a route to…", "make an endpoint that…"), says what it covers, and says it is not for edits that don't touch routes. Test: I asked "Add a DELETE /users/:id endpoint" without naming the skill, and Claude loaded `Skill(add-endpoint)` straight away. It then followed the steps: `deleteUser` in the store, the route with 400/404, three tests and a docs entry. That endpoint was only a test and isn't part of this PR.

## Command

`.claude/commands/review.md` adds `/review [file or focus]` (uses `$ARGUMENTS`). It checks the current changes against the project checklist (store-only data access, 400/404, error shape, tests, docs, `npm test` + lint, no secrets or `console.log`), marks each item ✅/❌ and lists the fixes without editing files. It's worth a shortcut because I'd otherwise retype the same seven-point checklist before every commit. When I ran it after the DELETE test, it went through all seven items. It also correctly reported that tests couldn't run at that point, because Node wasn't installed on my Mac yet.

## Hook

A **PostToolUse** hook on `Edit|MultiEdit|Write` runs `.claude/hooks/lint-edited-file.js`. It lints the edited file with ESLint if it's in `server.js`, `routes/`, `db/` or `tests/`, and exits with code 2 on errors so they go back to Claude. It **reacts** after edits instead of preventing them, because the standard is "every edited file stays lint-clean". Test: I put a deliberate `undefinedThing();` into `routes/health.js` and then had Claude edit that file. The hook fired, blocked with `11:1 'undefinedThing' is not defined (no-undef)`, and Claude removed the line. One thing I learned: when Claude appended the line with a shell command instead of the Edit tool, the hook didn't fire, because it only watches file-edit tools.

## Headless run

```
claude -p "Run the tests and tell me in one sentence whether they pass" --allowedTools "Bash(npm test:*)"
```
Answer: "Yes, all 8 tests pass, with 0 failures." The only tool pre-approved is `npm test`: no file edits, no other shell commands, no network. If the prompt tried to do anything else, it would have to stop and ask, and with nobody watching it simply couldn't.
