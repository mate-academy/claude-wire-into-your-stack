---
description: Check one endpoint against its docs, its tests and this repo's conventions
argument-hint: <METHOD> <path>, for example PUT /users/:id
allowed-tools: Read, Grep, Glob
---

Check this endpoint: $ARGUMENTS

If no endpoint is given above, list the endpoints in `routes/` and stop.

Read the handler in `routes/`, the store helper it calls in `db/store.js`, its entry in `docs/api.md`, and its tests in `tests/`. Do not change any file.

Answer with this table, one row per item, `pass` or `fail`, and the `file:line` that shows it:

| Check | Result | Where |
| --- | --- | --- |
| Bad input returns 400 before anything is read or written | | |
| A missing record returns 404 | | |
| Every error is `{ "error": "message" }` | | |
| All data goes through `db/store.js` | | |
| `docs/api.md` lists the same body and the same statuses as the code | | |
| Each status the handler can return has a test | | |

Write `n/a` when a check cannot apply to this endpoint. Under the table, list only the failures, each with the smallest fix. If nothing failed, say so in one line.
