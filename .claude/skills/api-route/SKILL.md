---
name: api-route
description: Use when creating or changing an Express API endpoint in this repo — adding or editing a route handler under routes/, a resource router, the store functions in db/store.js, mounting in server.js, request validation, 400/404 responses, endpoint tests in tests/, or the endpoint docs in docs/api.md. Do not use for changes that only touch the README, lint config, or CI.
---

# API route work in this repo

Follow the conventions in CLAUDE.md. This skill covers the steps and checks for a route change.

## Steps

1. **Route file.** One router per resource in `routes/<resource>.js`, created with `express.Router()` and exported with `module.exports`, following the shape of `routes/users.js`.
2. **Data access.** Read and write only through `db/store.js`. If the handler needs a new operation, add a named function there and export it. Do not keep arrays or counters in the route file.
3. **Validation.** Check required input at the top of the handler and return `400` with `{ "error": "..." }` before touching the store. Return `404` with `{ "error": "... not found" }` when a record is missing. Use the same wording style as the existing messages.
4. **Status codes.** `200` for reads and updates, `201` for creates with the created record in the body.
5. **Mounting.** Import the router in `server.js` and mount it with `app.use('/<base-path>', router)`.
6. **Tests.** Add or extend a file in `tests/` using `node:test`, `supertest` (`request(app)`), and `store.reset()` in `beforeEach`. Cover the success path, the `400` path, and the `404` path.
7. **API docs.** Update `docs/api.md` for each new or changed endpoint: method, path, body fields, status codes, and an example response.

## Checks before finishing

- Route file exports a router, and `server.js` mounts it.
- Every error response is `{ "error": "<message>" }`.
- Tests and `docs/api.md` match the actual status codes.
- Do not run `npm install`. Run `npm test` or `npm run lint` only when the user asks.

## Library reference

Express is pinned to 4.22.2 and supertest to 7.2.2 in `package-lock.json`. When an API detail is unclear, query the Context7 docs for those versions instead of relying on memory.
