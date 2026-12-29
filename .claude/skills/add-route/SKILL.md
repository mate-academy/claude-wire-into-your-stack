---
name: add-route
description: Use when adding or changing an HTTP endpoint or resource in this Express API (files in routes/), including its validation, error responses, store helpers and tests. Not for questions that only read or explain the code.
---

# Adding or changing a route

1. Read `docs/api.md` for the expected behaviour, and `routes/users.js` as the pattern to copy.
2. Keep one router file per resource in `routes/`. Mount a new one in `server.js` under its base path.
3. Read and write data only through helpers in `db/store.js`. Routes hold no state.
4. Validate input in the route:
   - `400` for bad input
   - `404` when the record does not exist
   - every error is JSON shaped `{ "error": "message" }`
5. Use `201` for a created record.
6. Add tests in `tests/` with `node:test`, `node:assert` and `supertest`. Cover success, `400` and `404`, and call `store.reset()` in `test.beforeEach`.
7. Update `docs/api.md` to match.
8. Run `npm test` and `npm run lint`, and report the results.
