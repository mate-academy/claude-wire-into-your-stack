---
name: add-route
description: Use when adding a new REST resource or endpoint to this Express API (e.g. "add a /posts route", "add DELETE /users/:id"). Covers the route file in routes/, the db/store.js helpers, mounting in server.js, supertest tests in tests/, and updating api.md. Not for general Express questions or refactors.
---

# Adding a route to Course API

Follow these steps in order.

1. **Store first.** Add any needed helpers to `db/store.js` and export them. Routes never hold state. Seed data lives in `seed()`, so make sure `reset()` restores it.
2. **Route file.** One file per resource in `routes/<resource>.js`: `express.Router()`, `module.exports = router`. Convert `req.params.id` with `Number(...)`.
3. **Status codes.** Validate input in the route: `400` for bad input, `404` when the record is missing, `201` on create. Errors are always JSON: `{ "error": "message" }`.
4. **Mount** the router in `server.js` under its base path (`app.use('/<resource>', router)`).
5. **Tests** in `tests/<resource>.test.js`: `node:test` + `node:assert` + `supertest` against `require('../server')`, with `test.beforeEach(() => store.reset())`. Cover the success path, `400`, and `404`.
6. **Docs.** Add the endpoint to `api.md` (method, path, body, status codes).
7. **Verify:** run `npm test` and `npm run lint`; both must pass.
