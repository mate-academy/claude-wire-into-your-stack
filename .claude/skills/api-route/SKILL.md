---
name: api-route
description: Conventions for HTTP endpoints in this Express API. Use when adding, changing, removing or fixing a route or endpoint in routes/, including its validation, status codes, data access, tests or API docs. Not for questions that only explain existing code, or for CI, tooling and Claude setup.
---

# Adding or changing an API route

## Route
- One file per resource in `routes/`, exporting an Express router. Mount a new router in `server.js` under its base path.
- Read and write data only through helpers in `db/store.js`. Add a helper there if one is missing; routes never hold state.
- Convert ID params with `Number(req.params.id)`.
- This is Express 4: a rejected promise in an `async` handler is not caught for you.

## Validation and responses
- Validate input in the route, including empty strings and a missing body.
- `400` for bad input, `404` when the record does not exist.
- `201` for a created record, `200` otherwise.
- Errors are JSON: `{ "error": "message" }`.

## Tests
- Add them to `tests/<resource>.test.js`, using `node:test` and `supertest` against the app from `server.js`.
- Call `store.reset()` in `test.beforeEach`.
- Cover the success case and each error status the route can return.

## Before finishing
- Update `docs/api.md`.
- Run `npm test` and `npm run lint`, and report the results.
