# NOTES

## Server (MCP)
I connected the official **filesystem** MCP server at project scope (`.mcp.json`, run with `npx`, no credentials) and pointed it at `./docs`. It gives Claude a sandboxed view of the API docs (`docs/api.md`) and nothing else. The permission rule in `.claude/settings.json` allows only the read-only tools `mcp__filesystem__read_text_file`, `mcp__filesystem__list_directory` and `mcp__filesystem__search_files`, not the whole server, so Claude can never write through it. I used it for real by having Claude read `docs/api.md` and list the documented endpoints.

## Skill
`add-api-route` captures how a route is written in this project: one router per resource mounted in `server.js`, all data through `db/store.js`, 400 on bad input, 404 on a missing record, errors shaped `{ "error": "message" }`, and matching tests, finishing with `npm test` and `npm run lint`. My first description ("Use when adding...") did not fire: Claude answered "no" when asked. I rewrote it to start with "ALWAYS use this skill before writing or editing any endpoint..." and listed concrete trigger phrases and the files involved (`routes/*.js`, `db/store.js`). Then "Add DELETE /users/:id", without naming the skill, triggered it: Claude followed the skill's 200/201 rules, added the 400 branch and tests.

## Command
`/review-route <file>` reviews a route file against the project checklist from CLAUDE.md (store-only data access, 400, 404, error shape, mounting, tests) and reports PASS/FAIL with line numbers without editing anything. It is worth a shortcut because the same checklist applies to every route and I run it before every PR; `$ARGUMENTS` takes the file path. I ran it on `routes/users.js` and it returned a table of findings.

## Hook
A **PostToolUse** hook (reacts after an edit) with matcher `Edit|Write|MultiEdit` runs `node .claude/hooks/lint-fix.js`, which runs `eslint --fix` on the edited `.js` file. Remaining errors exit with code 2, so Claude sees them and fixes them immediately. I used PostToolUse, not PreToolUse, because the standard (lint-clean code) can only be checked after the file exists. I triggered it by having Claude write a file containing `foo()`; the hook reported `'foo' is not defined`.

## Headless run
`claude -p "Using the filesystem MCP server, read docs/api.md and list the endpoints it documents, one per line." --allowedTools "mcp__filesystem__read_text_file,mcp__filesystem__list_directory"`. I allowed only the two read-only filesystem tools it needs. No Bash, Edit or Write, so with nobody watching it cannot change files or run commands. It returned the five documented endpoints.
