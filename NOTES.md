# NOTES

**MCP server.** I connected the official `fetch` server (`uvx mcp-server-fetch`) at project scope in `.mcp.json`. It needs no credentials, and it is useful here because the API is built on Express 4 and Node's built-in test runner, so Claude can pull the exact docs page for `express.json()`, `res.status()` or `node:test` instead of guessing from memory. My permission rule is `mcp__fetch__fetch` in `permissions.allow`: it lets Claude read a URL without a prompt, and nothing else. The server cannot write files or run commands, and I did not allow any other tool or the whole server.

**Skill.** The `add-route` skill captures the repeated recipe for a new endpoint: helper in `db/store.js`, route file in `routes/`, mount in `server.js`, supertest tests with `store.reset()`, and an `api.md` entry. The description names concrete triggers ("add a /posts route", "add DELETE /users/:id") and its own scope (this Express API, routes/store/tests/api.md), and says it is not for general Express questions, so it should fire on route-adding requests and nothing else.

**Command.** `/check-conventions [file-or-route]` reviews a file, a route, or the current `git diff` against the five conventions in CLAUDE.md and reports PASS/FAIL with line numbers. It is worth a shortcut because I would otherwise retype the same checklist before every commit, and it is read-only (`allowed-tools` has no Edit or Write).

**Hook.** A `PostToolUse` hook with matcher `Edit|Write|MultiEdit` runs `.claude/hooks/lint-edited.js`. It is reactive: it fires after a file has been changed, runs `eslint --fix --max-warnings 0` on project JS files, and if problems remain it exits with code 2 so Claude sees the lint output and fixes it.

**Automatic vs blocked.** Running without a prompt: fetching URLs through the fetch server (the single allow rule), and lint-fixing every edited JS file (the hook). Blocked or still gated: every other MCP tool and every other tool call still asks for permission, and the hook does not stop an edit from happening, it only forces Claude to repair lint failures afterwards. I did not add a PreToolUse guard or deny rules.
