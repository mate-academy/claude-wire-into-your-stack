---
name: add-endpoint
description: Use when adding or changing an HTTP endpoint (route) in this Express API, e.g. "add a DELETE /users/:id", "add a route to ...", "make an endpoint that ...". Covers the route file, the db/store.js helper, validation and error responses, tests and docs/api.md. Not for edits that don't touch routes.
---

# Adding an endpoint to this API

Follow these steps every time an endpoint is added or its behaviour changes.

1. **Store first.** Add or change a helper in `db/store.js`. Routes never touch data directly. Return `undefined` (or `false`) when the record doesn't exist, so the route can answer 404.
2. **Route.** Put the handler in the resource's file in `routes/` (one file per resource). For a new resource, create `routes/<resource>.js` exporting an `express.Router()` and mount it in `server.js` under its base path. Add a one-line comment above the handler in the existing style: `// METHOD /path — what it does.`
3. **Validate in the route.**
   - Bad or missing input → `400` with `{ "error": "message" }`.
   - Record not found → `404` with `{ "error": "<Thing> not found" }`.
   - Convert `:id` with `Number(req.params.id)`.
   - Never let a missing record crash the handler.
4. **Tests.** Add tests to `tests/<resource>.test.js` using `supertest` against the exported `app`, with `test.beforeEach(() => store.reset())`. Cover the success case, the 400 case and the 404 case.
5. **Docs.** Add or update the endpoint in `docs/api.md` in the same format as the others (method + path heading, body, status codes).
6. **Check.** Run `npm test` and `npm run lint`; both must pass.
