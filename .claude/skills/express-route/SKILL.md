---
name: express-route
description: Add or change an HTTP endpoint in this Express API. Use when asked to add, extend or modify a route, endpoint or resource (GET, POST, PUT, PATCH, DELETE), including its validation, error responses, store helper, tests and API docs. Not for general questions about the code.
---

# Adding or changing an endpoint

1. **Store first.** Data access lives in `db/store.js`. Add or reuse a helper there; a route never holds or mutates data itself. A helper returns `undefined` or `false` when the record is missing.
2. **Route.** Edit the resource's file in `routes/` (one file per resource). A new resource gets a new file, mounted in `server.js`. Put a one-line comment above the route.
3. **Validate in the route.** Bad input returns `400`, a missing record returns `404`. Error bodies are exactly `{ "error": "message" }`, and a missing user is `"User not found"`.
4. **Status codes.** `200` for reads and updates, `201` for a create, `204` with no body for a delete.
5. **Tests.** Add cases to `tests/<resource>.test.js` with `node:test`, `node:assert` and `supertest`: the success case and each error case. Keep `test.beforeEach(() => store.reset())`.
6. **Docs.** Update `docs/api.md` for the endpoint.
7. **Check.** Run `npm test` and `npm run lint`; both must pass.
