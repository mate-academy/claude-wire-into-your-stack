---
name: audit-routes
description: Audit Express routes against this project's conventions and report violations without changing any files
allowed-tools: Read, Grep, Glob
---

Review every file in `routes/` and check each against the conventions in CLAUDE.md:

1. Each resource has its own file and is mounted in `server.js`
2. No route holds state directly, and all data access goes through `db/store.js`
3. Input is validated, with a `400` on bad input and a `404` when a record is missing
4. Errors are returned as `{ "error": "message" }`

Report the results as a table with the columns: file, line, rule broken, suggested fix.

Do not edit any files. If everything passes, say so.
