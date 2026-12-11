---
name: add-route
description: Use when adding or changing an Express route/endpoint in this API (e.g. "add a DELETE /users/:id endpoint", "new /posts resource"). Encodes the project's route, validation, store and JSON error conventions.
---

# Adding a route

1. One route file per resource in `routes/`; export an Express router and mount it in `server.js` under its base path.
2. All data access goes through `db/store.js` (add a helper there if needed). Routes never hold state.
3. Validate input in the route: `400` on bad input, `404` when a record is missing.
4. Errors are JSON: `{ "error": "message" }`. Convert ids with `Number(req.params.id)`.
5. Add tests in `tests/` (supertest, `npm test`) covering success, 400 and 404; use `store.reset()` between tests.
6. Document the endpoint in `docs/api.md`, then run `npm run lint` and `npm test`.
