---
description: Review changes on this branch (or given files) against the Course API checklist
argument-hint: "[base ref or file paths - default: main]"
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the current changes in this repository against the project's conventions.

Scope: $ARGUMENTS
- If the scope above is empty, review everything that differs from `main`
  (`git diff main...HEAD` plus uncommitted changes from `git status`).
- If it is a git ref, diff against that ref instead.
- If it is one or more file paths, review only those files.

Check each changed file against this checklist and mark every item PASS, FAIL or N/A:

1. One route file per resource in `routes/`, and any new router is mounted in `server.js`.
2. Routes hold no state; all data access goes through `db/store.js`.
3. Input is validated in the route: `400` on bad input, `404` when a record is missing.
4. Every error response is JSON shaped exactly `{ "error": "message" }`.
5. Each new or changed behaviour has a test in `tests/` (happy path + each error branch),
   and tests call `store.reset()` before each test.
6. `docs/api.md` describes any new or changed endpoint.
7. No secrets, `.env` files or `.claude/settings.local.json` are part of the change.

Then run `npm run lint` and `npm test` and report their results.

Reply with:
- a table of the checklist (item, result, file:line evidence),
- lint and test results,
- a short list of concrete fixes, most important first. Do not edit files.
