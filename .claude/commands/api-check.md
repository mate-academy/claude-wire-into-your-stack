---
description: Read-only review of the API implementation against docs/api.md
---

Run a read-only API contract review. Do not modify any files.

1. Read `CLAUDE.md` and `docs/api.md`.
2. Inspect `server.js`, everything in `routes/`, and `db/store.js`.
3. Compare the documented GET, POST, and PUT behavior with the implementation: paths, methods, status codes, request validation, response shapes, and `404` for missing records. Errors should be JSON `{ "error": "message" }`.
4. Report findings grouped by **High**, **Medium**, and **Low** severity, most severe first. For each: a one-line summary, `file:line`, the conflicting doc section (if any), and a suggested fix.
5. End with a short list of what was checked and found consistent. If nothing is wrong, say so.

Only report what you verified in the code. Do not report undocumented endpoints or missing PATCH/DELETE unless they create a clear contract or security concern. Offer fixes afterward; do not apply them.

$ARGUMENTS
