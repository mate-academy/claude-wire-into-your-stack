---
description: Review a route file against this project's conventions
argument-hint: <resource, e.g. users>
allowed-tools: Read, Grep, Glob
---

Review `routes/$ARGUMENTS.js` against this checklist. Do not edit anything.

1. All data access goes through `db/store.js`.
2. Input is validated in the route: `400` on bad input, `404` on a missing record.
3. Error bodies are `{ "error": "message" }`.
4. Every status code path has a test in `tests/`.
5. `docs/api.md` matches what the code does.

Report one line per item: PASS or FAIL, with `file:line` for each failure.
