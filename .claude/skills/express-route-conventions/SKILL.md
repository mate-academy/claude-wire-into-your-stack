---
name: express-route-conventions
description: Use when adding or changing an HTTP endpoint or a new resource in this Express API (files in routes/, mounting in server.js, data helpers in db/store.js, tests in tests/). Not for unrelated tasks like docs, config, or dependency work.
---

# Writing routes in this project

Follow the pattern already used by `routes/users.js`.

## Layout
- One router file per resource in `routes/<resource>.js`, exporting an Express router with `module.exports = router`.
- Mount it in `server.js` with `app.use('/<resource>', <resource>Router)` next to the existing routers.
- CommonJS only (`require` / `module.exports`).

## Data access
- Routes never hold state. Every read and write goes through a helper in `db/store.js`.
- If a route needs new data behavior, add a helper to `db/store.js`, export it, and call it from the route. Keep `reset()` restoring the seed data.

## Validation and errors
- Validate input inside the route handler.
- Bad input: `400`. Missing record: `404`. Successful create: `201` with the new resource.
- Errors are always JSON in the shape `{ "error": "message" }`. Use the existing messages as a model, such as `User not found`.
- Convert `req.params.id` with `Number(...)` before calling the store.

## Tests
- Add tests in `tests/<resource>.test.js` using `node:test`, `node:assert`, and `supertest` against the exported `app` from `server.js`.
- Call `store.reset()` in `test.beforeEach` so each test starts clean.
- Cover the happy path, the `400` case, and the `404` case.

## Finish
- Update `docs/api.md` with the new endpoint.
- Run `npm run lint` and `npm test` before calling the work done.
