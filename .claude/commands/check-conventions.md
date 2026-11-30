---
description: Review changes against this project's conventions (read-only)
argument-hint: [base-ref, default main]
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Read, Grep, Glob
---

Review the changes on this branch against the project conventions in CLAUDE.md. Do not edit any files.

Write the whole report in Ukrainian (the user works in Ukrainian). Keep file paths, code, identifiers and the check names' technical terms (`400`, `404`, `store.reset()`) as they are. The final verdict line is `Можна мерджити` or `Потрібні правки (N зауважень)`.

Base to compare against: `$1` (if that is blank, use `main`).

1. Run `git diff <base>...HEAD` and `git status --short` to see committed and uncommitted changes. Read every changed file under `routes/`, `db/`, `tests/` and `server.js` in full, plus `docs/api.md`.
2. Check each point and mark it pass, fail or n/a:
   - **One route file per resource**, mounted in `server.js` under its base path.
   - **No state in routes**: all data access goes through `db/store.js`.
   - **Validation**: bad input returns `400`; a missing record returns `404`; create returns `201`.
   - **Error shape**: every error response is JSON `{ "error": "message" }`, nothing else.
   - **Tests**: new or changed endpoints have `node:test` + supertest tests in `tests/`, with `store.reset()` in `beforeEach`, covering the happy path and each error path.
   - **Docs**: `docs/api.md` documents every new or changed endpoint and its status codes.
3. Report a table of the checks, then list each failure as `file:line — what is wrong — how to fix`. If nothing under those paths changed, say so and stop.

End with a one-line verdict, exactly one of: `Можна мерджити` (no failures) or `Потрібні правки (N зауважень)` (N = number of failures).
