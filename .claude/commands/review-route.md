---
description: Review one route file against this project's conventions, without editing
argument-hint: <resource>
allowed-tools: Read, Grep, Glob
---

Review `routes/$1.js` against this project's conventions. Do not edit any files.

If no resource name was given, or `routes/$1.js` does not exist, list the files in `routes/` and stop.

Read the route file, `server.js`, `db/store.js`, `docs/api.md` and any tests for this resource, then check:

1. The router is mounted in `server.js` under its base path.
2. All data access goes through `db/store.js`, and the route holds no state.
3. Bad input returns `400` before the store is touched. Consider missing, empty and wrong-type values.
4. A missing record returns `404`.
5. Every error response is `{ "error": "message" }`, including errors raised before the route runs, such as malformed JSON.
6. Each endpoint is documented in `docs/api.md`, and the docs match what the code does.
7. Each success, `400` and `404` case has a test.

Report only the problems, most serious first. For each, give the file and line, what goes wrong with an example request, and a suggested fix. If a check passes, don't list it. If everything passes, say so in one line.
