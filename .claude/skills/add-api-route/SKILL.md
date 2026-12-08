---
name: add-api-route
description: Use when adding a new REST endpoint or resource to this Express API, e.g. "add a GET /orders route", "create an endpoint for posts", "add DELETE /users/:id", or "scaffold a new resource". Covers the one-router-file-per-resource layout, store-only data access, 400/404 validation, the { "error": "..." } response shape, mounting in server.js, and node:test + supertest tests. Not for editing an existing route's logic only, running tests, or code review.
---

# Adding an API route in this project

Follow these steps in order. They encode the conventions in CLAUDE.md, so the
new route looks like `routes/users.js` and `routes/health.js`.

## 1. Create the router file

- One file per resource: `routes/<resource>.js` (plural, lowercase, e.g. `orders.js`).
- Start with:

  ```js
  const express = require('express');
  const store = require('../db/store');

  const router = express.Router();
  ```

- Put a one-line comment above each handler with the method, path, and purpose,
  matching the existing style (`// GET /users/:id — fetch one user, or 404 if it doesn't exist.`).
- End the file with `module.exports = router;`.

## 2. Access data only through `db/store.js`

- Routes never hold state. If the resource needs data the store can't provide,
  add a helper to `db/store.js` (and export it) first, then call it from the route.
- Convert path ids with `Number(req.params.id)` before calling the store.

## 3. Validate input in the route

- Missing or invalid required fields → `400` with `{ "error": "<message>" }`.
  Example: `name and email are required`.
- Record not found → `404` with `{ "error": "<Resource> not found" }`.
- Successful create → `201`; successful read or update → `200` (`res.json(...)`).
- Error bodies are always JSON in the shape `{ "error": "message" }`. Never send
  plain text errors.

## 4. Mount the router in `server.js`

Add one line next to the existing mounts, under the resource's base path:

```js
const ordersRouter = require('./routes/orders');
// ...
app.use('/orders', ordersRouter);
```

Keep the `require` lines above the `app.use` lines, in the same order.

## 5. Write tests in `tests/<resource>.test.js`

- Use Node's built-in runner: `const test = require('node:test');` and `require('node:assert')`.
- Use `supertest` against the app: `const request = require('supertest'); const app = require('../server');`.
- Reset data before each test: `test.beforeEach(() => store.reset());`.
- Cover at least: the happy path (status and body), the `400` for bad input, and
  the `404` for a missing id.
- Use `assert.equal` for status codes and fields, as in `tests/users.test.js`.

## 6. Document it

Add a section to `docs/api.md` with the method, path, request body, and the
status codes it returns, in the same format as the existing Users section.

## 7. Verify

Run both commands and fix anything they report before you finish:

```
npm run lint
npm test
```
