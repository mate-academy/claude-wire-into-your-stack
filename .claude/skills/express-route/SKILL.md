---
name: express-route
description: Use when adding, changing or removing an HTTP endpoint in this Course API, such as a new GET/POST/PUT/PATCH/DELETE route under routes/, a new resource router, or a change to a route's validation or status codes. Applies the project's route pattern (router file per resource, data through db/store.js, 400/404 with { "error": "message" }), plus the matching supertest test in tests/ and the entry in docs/api.md. Not for questions about the code, lint-only fixes, or changes to Claude config.
---

# Writing a route in the Course API

Every endpoint in this repo follows the same shape. Follow all five steps; a route is not done until its test and docs entry exist.

## 1. Router file: one per resource, in `routes/<resource>.js`

```js
const express = require('express');
const store = require('../db/store');

const router = express.Router();

// METHOD /<resource>/:id — one-line description of what it does.
router.get('/:id', (req, res) => {
  const item = store.getThing(Number(req.params.id));
  if (!item) {
    return res.status(404).json({ error: 'Thing not found' });
  }
  return res.json(item);
});

module.exports = router;
```

- Put a `// METHOD /path — description` comment above every handler.
- Cast `req.params.id` with `Number(...)`, because ids in the store are numbers.
- Use `return res...` on every branch of the handler.
- A new resource is mounted in `server.js` as `app.use('/<resource>', <resource>Router);` next to the existing routers.

## 2. Data goes only through `db/store.js`

- Routes never keep arrays or counters themselves. When you need a new operation (for example `deleteUser`), add a function to `db/store.js` and export it.
- Store functions return `undefined` (or `false` for delete) when the record is missing, and the route turns that into a 404.
- If you add a new collection, seed it in `seed()` so `store.reset()` still restores a clean state for the tests.

## 3. Validation and errors

- Validate the body in the route before calling the store.
- Missing or invalid input returns **400**. A record that doesn't exist returns **404**.
- Every error body has exactly the shape `{ "error": "message" }`. The message is short and sentence-case, like `'User not found'` or `'name and email are required'`.
- Success codes: `200` with JSON for reads and updates, `201` with the created record for POST, and `204` with no body for DELETE.

## 4. Tests in `tests/<resource>.test.js`

The tests use Node's built-in runner with supertest. Match the existing file:

```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('DELETE /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).delete('/users/999');
  assert.equal(res.status, 404);
});
```

- Name each test `'<METHOD> <path> <expected behaviour>'`.
- Cover the happy path and every 400 and 404 branch you added.
- Never start a server: import `app` from `../server`.

## 5. Docs in `docs/api.md`

Add a `### METHOD /path` heading under the resource's section, with one or two sentences listing the required body fields, the success status and each error status.

## Finish

Run `npm test` and `npm run lint`. Both must pass. (A project hook already runs `eslint --fix` on each edited `.js` file.)
