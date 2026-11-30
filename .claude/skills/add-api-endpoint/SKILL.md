---
name: add-api-endpoint
description: Use when adding or changing an HTTP endpoint or a whole resource in this Express course API, such as a new route like DELETE /users/:id, or a new resource like /posts. Covers the full repeated workflow, which is a db/store.js helper, a file in routes/, mounting in server.js, a node:test and supertest test file in tests/, and the docs/api.md entry, plus the 400, 404 and `{ "error": "message" }` conventions. Not for bug fixes unrelated to endpoints, tooling or CI changes, or questions about the code.
---

# Add or change an API endpoint

Every endpoint in this project follows the same five-step shape. Do all of them, in order. Reference implementation: `routes/users.js`, `tests/users.test.js`.

## 1. Data access: `db/store.js`
- Routes never hold state. Add a helper to `db/store.js` (e.g. `deletePost(id)`) and export it.
- Helpers return the record, or `undefined` when it is missing. The route turns that into a 404.
- A new resource gets its own array and `nextId` counter, seeded in `seed()` so `reset()` restores it for tests.

## 2. Route: `routes/<resource>.js`
- One file per resource, exporting an Express router (`express.Router()`). Start the file with `require('express')` and `require('../db/store')`.
- Put a one-line comment above each handler: `// GET /users/:id — fetch one user, or 404 if it doesn't exist.`
- Convert ids with `Number(req.params.id)`.
- Validate input in the route and return **400** on bad input. Return **404** when the record is missing. Create returns **201**.
- Error bodies are always JSON: `res.status(404).json({ error: 'User not found' })`. Use the shape `{ "error": "message" }` and no other.
- Use `return res...` so handlers never fall through.

## 3. Mount: `server.js`
- For a new resource, `require` the router and add `app.use('/<resource>', <resource>Router)` beside the existing ones. Skip this step when only adding to an existing router.

## 4. Tests: `tests/<resource>.test.js`
- Use Node's built-in runner and supertest: `require('node:test')`, `node:assert`, `supertest`, the app from `../server` and `../db/store`.
- Add `test.beforeEach(() => store.reset());` so each test starts from seed data.
- Each test is `test('METHOD /path does X', async () => { ... })`, calling `request(app)` and asserting `res.status` and the relevant `res.body` fields.
- Cover the happy path and each error path (400 for bad input, 404 for a missing record).

## 5. Docs: `docs/api.md`
- Add a `### METHOD /path` section under the resource's heading. State the body requirements and every status code returned (`200`/`201`, `400`, `404`), matching the style of the existing entries.

## Finish
Run `npm test` and `npm run lint`. Both must pass before reporting the work done.
