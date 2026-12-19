---
description: Review changed code (or a given path) against this API's conventions
argument-hint: "[path]"
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*), Bash(npm test), Bash(npm run lint)
---

Review code in this project against its conventions. Do not edit any file.

Target: $ARGUMENTS

If the target above is empty, review what this branch changes: `git diff main...HEAD` (use `origin/main...HEAD` if there is no local `main`), `git diff HEAD` and untracked files from `git status`. If nothing under `server.js`, `routes/`, `db/`, `tests/` or `docs/` changed, say so and stop. If a path is given, review every endpoint it defines or uses.

Checklist:
1. One route file per resource, mounted in `server.js`.
2. All data access goes through `db/store.js`; routes hold no state.
3. Bad input returns `400`, a missing record returns `404`.
4. Every error response is JSON shaped `{ "error": "message" }`, including errors thrown by middleware.
5. Each endpoint has tests in `tests/` for success and for every `400` and `404` it can return.
6. `docs/api.md` matches the endpoint's behaviour and status codes.

Then run `npm test` and `npm run lint`.

Report:
- A table with one row per checklist item: pass, fail or not applicable.
- For each fail: `file:line`, what is wrong, and a one-line fix. Report only what you confirmed in the files.
- The test and lint results.
