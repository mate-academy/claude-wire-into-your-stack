---
name: add-api-route
description: ALWAYS use this skill before writing or editing any endpoint, route, or resource in this Express API - any request like "add DELETE /users/:id", "add an endpoint", "new route", "add a /posts resource", "add PATCH", "handle 404/400 in a route", or any change to routes/*.js, db/store.js, or server.js route mounting. Defines the project's required route conventions - one router file per resource, data access only via db/store.js, 400 on bad input, 404 on missing record, JSON errors shaped { "error": "message" }, and matching tests in tests/. Not for general questions, docs, README, or non-route code.
---

# Adding or changing an API route

Follow the pattern already used in `routes/users.js`, `db/store.js`, and `tests/users.test.js`.

## 1. Data access: `db/store.js`
- Routes never hold state. Add any new read/write as a helper function in `db/store.js` and export it.
- Lookup/update helpers return `undefined` when the record is missing (the route turns that into a 404).
- If you add a new resource, add its seed data to `seed()` so `store.reset()` restores it for tests.

## 2. Route file: `routes/<resource>.js`
- One file per resource, exporting an Express router (`module.exports = router`).
- New resource: create the file, then mount it in `server.js` with `app.use('/<resource>', <resource>Router)`.
- Convert ids with `Number(req.params.id)`.
- Validate input first and return `400` on bad input: `res.status(400).json({ error: 'name and email are required' })`.
- Return `404` when the record is missing: `res.status(404).json({ error: 'User not found' })`.
- Success codes: `200` for reads/updates, `201` for creates.
- Every error response is JSON in exactly the shape `{ "error": "message" }` - never plain text, never other keys.
- Use `return res...` so handlers stop after responding. Add a one-line comment above each handler: `// METHOD /path - what it does.`

## 3. Tests: `tests/<resource>.test.js`
- Use Node's built-in runner: `node:test`, `node:assert`, and `supertest` against `require('../server')`.
- Start with `test.beforeEach(() => store.reset());`.
- Test names read `METHOD /path does X` (e.g. `PUT /users/:id returns 404 for a missing user`).
- Cover the happy path plus each error branch (400 for bad input, 404 for a missing record).

## 4. Verify
- Run `npm test` and `npm run lint`; both must pass before you finish.
