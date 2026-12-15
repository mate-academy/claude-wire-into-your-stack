---
description: Review this branch's changes against the project checklist
argument-hint: [base branch, default main]
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on this branch against the project checklist. Do not edit any files.

Base branch: $ARGUMENTS. If that is blank, use `main`.

1. Get the changes: `git diff <base>...HEAD` plus anything uncommitted: `git diff --cached` for staged changes, `git diff` for unstaged changes, and `git status --short --untracked-files=all` to find untracked files, which no diff shows, so read those directly. If there are no changes to app code (`server.js`, `routes/`, `db/`, `tests/`, `docs/`), say so and stop.
2. Check each changed endpoint and file against this checklist:
   - One router per resource in `routes/`, mounted in `server.js` under its base path.
   - Data is read and written only through `db/store.js`; routes hold no state.
   - Bad input returns `400`, a missing record `404`, a create `201`.
   - Every error response is JSON shaped `{ "error": "message" }`.
   - New or changed behaviour has tests in `tests/` using `node:test` and `supertest`, with `store.reset()` before each test, covering every status the endpoint returns.
   - `docs/api.md` describes every new or changed endpoint.
   - CommonJS (`require`/`module.exports`), not `import`.
3. Run `npm run lint` and `npm test`.
4. Report a table with one row per checklist item: ✅ or ❌, and for each ❌ the `file:line` and the fix. End with the lint and test results and a one-line verdict: ready to push, or what to fix first.
