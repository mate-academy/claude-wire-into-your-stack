# NOTES

Status as of 2026-12-10. Items marked "Verified" were run in the session named in the item. Items marked "Not re-checked" were recorded in earlier notes and were not re-run here. Unchecked items remain open.

## MCP server: Context7

- `.mcp.json` declares Context7 at project scope as a remote HTTP server at `https://mcp.context7.com/mcp`. It contains no secrets, API keys, or absolute paths.
- Git status at the start of this session showed `.mcp.json` as untracked, so the configuration is not yet shared through a commit.
- Not verified: whether the endpoint needs an API key or OAuth sign-in in a fresh setup.
- Not re-checked: an earlier session recorded a successful Supertest 7.2.2 lookup through Context7. No Context7 call was made in this session.

## Shared project permissions

- `.claude/settings.json` is at project scope and allows exactly two tools: `mcp__context7__resolve-library-id` and `mcp__context7__query-docs`.
- The file also holds the project `PostToolUse` hook (see below).
- Git status at the start of this session showed `.claude/` as untracked, so these permissions are not yet shared through a commit.
- Not verified: the `/permissions` view in an interactive session.

## Skill: `api-route`

- Location: `.claude/skills/api-route/SKILL.md`.
- Covers the router file, store function, 400/404 validation, mounting in `server.js`, `node:test` and Supertest tests, and `docs/api.md`.
- Observed in this session: while planning a new `GET /users/search` endpoint, the assistant read `SKILL.md` with the Read tool. The request did not name the skill. The assistant did not make a Skill tool invocation.
- Not confirmed: an explicit Skill tool invocation of `api-route`.
- Not verified: discovery and use of the skill in a fresh session that does not name it. This has not been tested.
- Not re-checked: an earlier session recorded a DELETE endpoint plan that followed the skill's steps.

## Command: `/review`

- Location: `.claude/commands/review.md`.
- Read-only: `allowed-tools` is limited to reading files and non-mutating git commands.
- Verified (earlier session): `/review routes/users.js` ran as a scoped, read-only review and reported findings without changing files.

## Hook: syntax check after edits

- Event and matcher: `PostToolUse` with matcher `Edit|Write`, set at project scope in `.claude/settings.json`.
- Script: `.claude/hooks/check-js-syntax.js`. It runs `node --check` on `.js`, `.cjs`, and `.mjs` files and exits with code 2 on failure so Claude receives the error.
- Verified (earlier session): a temporary file containing `const broken = ;` was written with Write. The hook fired and reported `SyntaxError: Unexpected token ';'` with the file path and line. The temporary file was then removed.

## Headless CLI review

- Verified (earlier session): a read-only review of `routes/users.js` ran with `claude -p` using `--model haiku`, `--tools "Read,Grep,Glob"`, `--allowedTools "Read,Grep,Glob"`, `--permission-mode dontAsk` and `--max-turns 10`. It produced a Russian report and modified no files.

## Open items

- [ ] `/mcp` shows `context7` connected in an interactive session.
- [ ] `/permissions` lists the two allowed Context7 tools.
- [ ] Explicit Skill tool invocation of `api-route` is confirmed.
- [ ] Automatic skill triggering from a request that does not name `api-route`, tested in a fresh session.
- [ ] Application findings from the `/review` run (API validation, tests) are not yet addressed. Product code is unchanged.
- [ ] `.mcp.json` and `.claude/` are committed, so the project-scope setup is shared.
