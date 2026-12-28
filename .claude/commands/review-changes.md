---
description: Review changes against this project's conventions (optional argument - base branch or commit)
argument-hint: "[base-ref]"
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*), Bash(git log:*)
---

Review the changes in this repository against the project's conventions. Do not edit any file.

Base to compare with: `$ARGUMENTS` (if empty, use `origin/main`).

Look at `git diff <base>` (committed and uncommitted changes) and `git status` for untracked files, and read any new file in full.

Check each item and mark it PASS, FAIL or N/A, with `file:line` for every failure:

1. One route file per resource, mounted in `server.js`.
2. All data access goes through `db/store.js`; routes hold no state.
3. Input is validated: `400` for bad input, `404` for a missing record.
4. Error responses are `{ "error": "message" }`.
5. Tests cover the success case and each error status.
6. `docs/api.md` matches the routes.
7. No secrets or `.env` contents are in the changes.

Finish with one line: ready to merge, or what must be fixed first.
