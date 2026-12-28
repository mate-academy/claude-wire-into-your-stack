---
name: add-endpoint
description: Use when adding a new API endpoint, route or resource to this Express API, or changing the request handling of an existing one (for example "add DELETE /users/:id" or "create a products resource"). Covers the route file, db/store.js helpers, validation, error responses, tests and docs/api.md. Not for questions about the code, reviews, tooling or CI changes.
---

# Adding or changing an endpoint

A change is complete only when all of these are done, in this order.

1. **Store** (`db/store.js`): add or extend a helper and export it. Routes never hold state or touch the data array. A helper that cannot find a record returns `undefined` (or `false`). New data must be restored by `reset()`.
2. **Route** (`routes/<resource>.js`): one file per resource, exporting an Express router. A new resource is also mounted in `server.js` under its base path.
   - Put a comment above each handler: `// METHOD /path — what it does.`
   - Convert ids with `Number(req.params.id)`.
   - Validate in the route. Bad input returns `400`; a missing record returns `404`.
   - Errors are always `{ "error": "message" }`.
   - Success: `200` with the record, `201` on create, `204` with no body on delete.
   - `return` every response inside a handler that has more than one exit.
3. **Tests** (`tests/<resource>.test.js`): `node:test`, `node:assert` and `supertest` against the app exported by `server.js`, with `test.beforeEach(() => store.reset())`. Cover the success case and every error status the endpoint can return. Name tests `METHOD /path does something`.
4. **Docs** (`docs/api.md`): document the method, path, body and every status code.
5. **Verify**: run `npm test` and `npm run lint`, and report the results.
