---
description: Explain how a route works, read-only
allowed-tools: Read, Grep, Glob
argument-hint: <route, e.g. "POST /users">
---

Explain how this route works: $ARGUMENTS

   1. Find the route handler in `routes/` and the router mounting in `server.js`
2. Trace each call it makes into `db/store.js`
3. Summarize the request shape, the success response, and every error response (400/404) with its `{ "error": "message" }` body
4. Point to the matching test in `tests/`, or say there isn't one

Do not edit any files.
