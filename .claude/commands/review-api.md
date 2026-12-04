---
description: Review the current branch's changes against this project's API checklist
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Read, Grep
argument-hint: [optional focus, e.g. "error handling"]
---

Review the changes on this branch against `main`.

Changes:
!`git diff main...HEAD --stat`

Read the full diff with `git diff main...HEAD`, then check each item and report pass or fail with the file and line:

1. Each resource has its own file in `routes/` and is mounted in `server.js`.
2. Routes use only `db/store.js` helpers and keep no state of their own.
3. Bad input returns `400`, a missing record returns `404`, and a create returns `201`.
4. Every error is JSON in the shape `{ "error": "message" }`.
5. New behavior has tests in `tests/` using `node:test` and `supertest`, covering success, `400`, and `404`.
6. `docs/api.md` documents any new or changed endpoint.
7. No secrets and no unrelated files in the diff.

Extra focus from the user (may be empty): $ARGUMENTS

End with a short verdict and the top fixes, most important first. Do not edit any files.
