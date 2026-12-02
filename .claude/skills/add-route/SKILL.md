---
name: add-route
description: Use when adding or changing a route/resource in this Express API (new endpoint, new resource file, new store helper, or its tests) so the result matches this repo's existing conventions for routing, validation, error shape, and test structure.
---

# Adding a route in this API

This project has one established pattern for resources. Follow it exactly rather than inventing a new shape.

## Route file (`routes/<resource>.js`)

- One file per resource, exporting an `express.Router()`.
- Mount it in `server.js` under its base path: `app.use('/<resource>', <resource>Router);`
- A one-line `//` comment above each route describing the method, path, and behavior (see `routes/users.js`).
- Handlers never hold or mutate state directly — all reads/writes go through `db/store.js`.
- Validation and status codes:
  - Missing/invalid input → `400` with `{ "error": "<message>" }`
  - Record not found → `404` with `{ "error": "<message>" }`
  - Success → `200` (GET/PUT) or `201` (POST), returning the resource as JSON
- IDs from `req.params` are converted with `Number(...)` before being passed to the store.
- `PUT` treats all fields as optional but requires at least one to be present.

Example shape, from `routes/users.js`:

```js
const express = require('express');
const store = require('../db/store');

const router = express.Router();

// GET /things/:id — fetch one thing, or 404 if it doesn't exist.
router.get('/:id', (req, res) => {
  const thing = store.getThing(Number(req.params.id));
  if (!thing) {
    return res.status(404).json({ error: 'Thing not found' });
  }
  return res.json(thing);
});

module.exports = router;
```

## Store (`db/store.js`)

- Add plain functions (`listThings`, `getThing`, `createThing`, `updateThing`) alongside the existing ones in the same file — don't create a per-resource store file.
- `get*` returns `undefined` when not found; the route turns that into a `404`.
- New resources also need seed data in `seed()` and must be reset by the existing `reset()`, so tests stay isolated.

## Tests (`tests/<resource>.test.js`)

- Node's built-in `node:test` + `node:assert`, with `supertest` driving requests against the exported `app`.
- `test.beforeEach(() => store.reset())` at the top so every test starts from clean seed data.
- One `test(...)` per behavior, named as a plain sentence describing the HTTP call and expected outcome (e.g. `'POST /things creates a thing'`, `'GET /things/:id returns 404 for a missing thing'`).
- Cover at minimum: the happy path for each verb, and the 404/400 cases.
- Assert on `res.status` and the relevant `res.body` fields — don't assert on unrelated response shape.

Example shape, from `tests/users.test.js`:

```js
test('GET /things/:id returns 404 for a missing thing', async () => {
  const res = await request(app).get('/things/999');
  assert.equal(res.status, 404);
});
```

## After writing the route

- `npm run lint` — must pass (routes/db/tests are linted).
- `npm test` — must pass.
