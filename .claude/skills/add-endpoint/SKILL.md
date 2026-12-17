---
name: add-endpoint
description: Use when adding, changing or removing an HTTP endpoint or resource in this Express Course API (for example "add DELETE /users/:id", "add a /posts resource", "make PUT /users validate email", "return 404 when..."). Covers the route file, the db/store.js helper, mounting in server.js, 400/404 validation with the { "error": "message" } shape, supertest tests, and the docs/api.md entry. Do not use for questions that only explain existing code, for lint/CI/config changes, or for edits to docs alone.
---

# Add or change an endpoint

Follow these steps in order. Read the existing files first and copy their style.

## 1. Data access: `db/store.js`

- Put all state and data logic in `db/store.js`. A route never holds state.
- Add one plain function per operation (for example `deleteUser(id)`).
- Return `undefined` (or `false` for a delete) when the record is missing. Do not throw.
- Add the new function to `module.exports`.
- For a new resource: add its array and `nextId` counter, put seed rows in `seed()`, so `reset()` restores them.

## 2. Route: `routes/<resource>.js`

- Use one file per resource. Export an `express.Router()`.
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Parse ids with `Number(req.params.id)`.
- Validate input in the route, before the store call:
  - Bad or missing body fields → `return res.status(400).json({ error: '...' });`
  - Record not found → `return res.status(404).json({ error: '<Resource> not found' });`
- Every error body has exactly this shape: `{ "error": "message" }`. No other keys.
- Success codes: `200` with JSON for read and update, `201` with the created record for create, `204` with `res.status(204).end()` for delete.
- Use `return` on every response in a handler that has more than one exit.

## 3. Mount: `server.js` (new resource only)

- `require` the router at the top, next to the other routers.
- Mount it with `app.use('/<resource>', <resource>Router);` under its base path.

## 4. Tests: `tests/<resource>.test.js`

- Use Node's built-in runner and supertest. Use the same header as `tests/users.test.js`:
  ```js
  const test = require('node:test');
  const assert = require('node:assert');
  const request = require('supertest');
  const app = require('../server');
  const store = require('../db/store');

  test.beforeEach(() => store.reset());
  ```
- Name each test `'<METHOD> <path> <expected behaviour>'`.
- Write one test for the success case and one for each error case (400, 404) the endpoint has.
- Assert `res.status` with `assert.equal`, then check the important body fields.
- Do not start a server. `request(app)` is enough.

## 5. Docs: `docs/api.md`

- Add or update the `### METHOD /path` section under its resource heading.
- Give the body fields, the success status, and each error status, in the existing wording style.

## 6. Verify

Run both commands and fix every failure before you report done:

```
npm test
npm run lint
```
