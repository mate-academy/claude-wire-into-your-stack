---
description: Review changes against the Course API conventions checklist from CLAUDE.md
argument-hint: [file-or-route, optional]
allowed-tools: Read, Grep, Glob, Bash(git diff:*), Bash(git status:*)
---

Review `$ARGUMENTS` (if empty, review the output of `git diff HEAD`) against the conventions in CLAUDE.md. Report each item as PASS / FAIL with file:line for failures:

1. One route file per resource, mounted in `server.js` under its base path.
2. All data access goes through `db/store.js`; routes hold no state.
3. Input is validated in the route: `400` on bad input, `404` for a missing record.
4. Errors are JSON shaped `{ "error": "message" }`.
5. New or changed endpoints have tests in `tests/` and an entry in `api.md`.

Do not modify any files. End with a one-line verdict.
