---
description: Review a route file against this project's conventions
argument-hint: <path to route file, e.g. routes/users.js>
---

Review `$ARGUMENTS` against the project checklist from CLAUDE.md. Read the file, `db/store.js`, and the matching test file, then report each item as PASS or FAIL with a line reference:

1. Data access goes only through `db/store.js` (no state held in the route).
2. Input is validated in the route and bad input returns `400`.
3. A missing record returns `404`.
4. Every error response is JSON shaped `{ "error": "message" }`.
5. The router is mounted in `server.js` under its base path.
6. Tests exist for the happy path and for each 400/404 branch.

Do not change any files. End with a short list of concrete fixes for any FAIL.
