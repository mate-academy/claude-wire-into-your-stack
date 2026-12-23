---
description: Review changes against this project's conventions checklist
argument-hint: [file or folder — defaults to the uncommitted diff]
---

Review the code against this project's conventions. Scope: $ARGUMENTS

If no scope was given above, review the uncommitted changes (`git diff HEAD`, plus untracked files from `git status`). Otherwise review only the given file or folder.

Check each item and report pass or fail with a `file:line` for every failure:

1. **One route file per resource**, exporting an Express router and mounted in `server.js` under its base path.
2. **All data access goes through `db/store.js`**. Routes hold no state of their own (no module-level arrays or counters).
3. **Input is validated in the route**: `400` on bad input, `404` when a record is missing.
4. **Error responses are JSON** in the shape `{ "error": "message" }`, never plain text or other keys.
5. **Tests exist** in `tests/` for every new or changed route, using `node:test` and `supertest`, with `store.reset()` in `beforeEach`, and covering each status code the route returns.
6. **`docs/api.md`** documents every new or changed endpoint.

Read-only: do not edit any files. End with a one-line verdict (`OK to merge` or `Needs changes`) and the list of failed items.
