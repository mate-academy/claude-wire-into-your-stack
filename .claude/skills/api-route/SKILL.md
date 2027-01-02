---
name: api-route
description: Use when adding, changing or removing an HTTP endpoint or resource in this Express API (files in routes/, their data helpers in db/store.js, mounting in server.js). Not for questions about existing routes, or for tooling, CI or Claude configuration.
---

# Writing a route in this API

## Where things go
- One file per resource in `routes/<resource>.js`, exporting an Express router.
- Mount a new router in `server.js`: `app.use('/<resource>', <resource>Router);`
- All data access goes through `db/store.js`. Routes never hold state. If a helper is missing, add it to the store and export it.
- A new collection in the store must also be restored by `seed()`, so that `reset()` gives tests a clean start.

## Handler rules
- Convert id parameters with `Number(req.params.id)`.
- Validate input in the route and return `400` before touching the store.
- Return `404` when a record is missing.
- Errors are always `{ "error": "message" }`.
- Create returns `201` with the new record.
- `return` every response inside a handler that has more than one exit.
- Put a one-line comment above each route: `// METHOD /path — what it does.`

## Finish the change
1. Add tests to `tests/<resource>.test.js` using `node:test` and `supertest`, with `test.beforeEach(() => store.reset())`. Cover the success case and each `400` and `404`.
2. Document the endpoint in `docs/api.md`, in the same format as the others.
3. Run `npm test` and `npm run lint`.
