---
name: api-review
description: Review, inspect, or analyze this Express API's routes, endpoint behavior, request validation, or consistency between the implementation and docs/api.md. Use when the user asks to review, audit, or check API routes, status codes, response shapes, or whether the code matches the documented API contract.
---

# API Review

Read-only review of the Course API against its documented contract.

## Rules
- Do not modify any files unless the user explicitly asks.
- Report only what you verified in the code; cite `file:line` for every finding.

## Steps

1. **Read context first**
   - `CLAUDE.md` for conventions (one router per resource, all data via `db/store.js`, validate in route, `400` on bad input, `404` on missing record, errors as `{ "error": "message" }`).
   - `docs/api.md` for the documented contract (endpoints, methods, request bodies, status codes, response shapes).

2. **Inspect the implementation**
   - `server.js`: which routers are mounted and at which base paths.
   - Relevant files in `routes/` (`users.js`, `health.js`, others).
   - `db/store.js`: what each helper returns for found and missing records, and how IDs are typed.

3. **Compare actual behavior with the contract**
   - **Methods and paths**: check only the documented GET, POST, and PUT routes: each exists with the right HTTP method and mount path. Do not assume PATCH or DELETE endpoints must exist. Do not report undocumented endpoints as issues unless they create a clear contract or security concern.
   - **Status codes**: success codes (`200`/`201`/`204`) match the docs; `400` for invalid input; `404` for missing records.
   - **Request validation**: required fields, types, and empty or malformed bodies are checked in the route before touching the store; route params (e.g. `:id`) are parsed and validated consistently with how `store.js` keys records. For `PUT /users/:id`, the documented contract allows `name`, `email`, or both, so do not flag a request with only one of them as invalid; a body with neither should still be rejected with `400`.
   - **Response shapes**: fields and nesting match the docs; errors are always JSON `{ "error": "message" }`, never plain text or a different key.
   - **Missing-record behavior**: GET and PUT by id each return `404` when the store returns nothing, rather than `200` with null or a crash.
   - **Conventions**: routes never hold state themselves; data access goes through `db/store.js`.

4. **Report findings**, grouped by severity, most severe first:
   - **High**: behavior contradicts the docs in a way clients will hit (wrong status, wrong shape, missing endpoint, unhandled missing record, crash on bad input).
   - **Medium**: validation gaps, inconsistent error format, convention violations.
   - **Low**: doc wording drift, naming, minor inconsistencies.

   Each finding: one-line summary, `file:line` of the code, the doc section it conflicts with (if any), and a suggested fix. If the docs are wrong rather than the code, say so. End with a short list of what was checked and found consistent. If nothing is wrong, say so plainly.

5. **Do not apply fixes.** Offer to make changes afterward and wait for the user's go-ahead.
