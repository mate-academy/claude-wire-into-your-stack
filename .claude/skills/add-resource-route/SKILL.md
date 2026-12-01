---
name: add-resource-route
description: Use when adding a new API resource or a new endpoint to this Express course API — e.g. "add a /products resource", "add DELETE /users/:id", "create an endpoint for orders". Covers the route file, db/store.js helpers, mounting in server.js, tests and docs/api.md. Not for changing app config, CI, or Claude wiring.
argument-hint: <resource-name> [fields...]
---

# Add a resource route

Adds a new resource to the API so it matches the conventions in `CLAUDE.md` and the
pattern in `routes/users.js`. Arguments: `$ARGUMENTS` (resource name, e.g. `books`, and
optionally its fields, e.g. `title author`). If the resource name or its required fields
are unclear, ask before writing code.

Below, `<resource>` is the plural, lowercase name (`books`), `<Resource>` the singular,
capitalised name (`Book`), and `<item>` the singular, lowercase name (`book`).

## 1. Store helpers: `db/store.js`

All data access goes through this file. Routes never hold state themselves.

- Add a module-level array and its own id counter: `let <resource> = [];` and `let next<Resource>Id = 1;`.
  Don't reuse the users counter.
- Seed it inside the existing `seed()` function so `reset()` restores it for the tests.
  Add one or two records and set the counter to the next free id.
- Add `list<Resource>s`, `get<Resource>(id)`, `create<Resource>(fields)` and
  `update<Resource>(id, fields)`, following the user helpers. `update*` returns `undefined`
  for a missing record and only overwrites fields that are not `undefined`.
- Add the new functions to `module.exports`.

## 2. Router: `routes/<resource>.js`

One file per resource, exporting an `express.Router()`. Copy the structure of `routes/users.js`:

```js
const express = require('express');
const store = require('../db/store');

const router = express.Router();

// Route params are always strings; return the id as a positive integer, or null if invalid.
function parseId(raw) {
  const id = Number(raw);
  return Number.isInteger(id) && id > 0 ? id : null;
}

router
  .route('/')
  .get((req, res) => { /* list */ })
  .post((req, res) => { /* validate body → 400, create → 201 */ });

router
  .route('/:id')
  .get((req, res) => { /* parseId → 400, missing → 404, else 200 */ })
  .put((req, res) => { /* parseId → 400, empty body → 400, missing → 404, else 200 */ });

module.exports = router;
```

Rules:
- Group handlers that share a path with chained `router.route(path)` calls.
- Validate `:id` with `parseId` before touching the body. On failure return
  `400 { "error": "id must be a positive integer" }`.
- Validate required body fields in the route and return `400` when one is missing.
- Return `404 { "error": "<Resource> not found" }` when the store returns `undefined`.
- Every error response is JSON shaped `{ "error": "message" }`.
- `return` every `res.*` call inside a branch so no handler responds twice.
- Don't use regex-constrained params such as `/:id(\d+)`. Express 5 removed that syntax;
  `parseId` works in both versions.
- Only add the methods the user asked for. Don't add DELETE or extra routes on your own.

## 3. Mount it: `server.js`

- `const <resource>Router = require('./routes/<resource>');` next to the other requires.
- `app.use('/<resource>', <resource>Router);` next to the other mounts, after `express.json()`.

## 4. Tests: `tests/<resource>.test.js`

Use Node's built-in runner with supertest, like `tests/users.test.js`:

```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());
```

Cover at least:
- the list returns the seeded records
- `GET /:id` returns 404 for a missing id (e.g. `999`) and 400 for a non-numeric id (`abc`)
- `POST` returns 201 with valid input and 400 when a required field is missing
- `PUT` returns 200 on success, 404 for a missing id and 400 for a non-numeric id

## 5. Docs: `docs/api.md`

Add a `## <Resource>s` section in the same style as `## Users`: an example record, then one
`### METHOD /path` entry per endpoint listing its success status and every `400` and `404` case.

## 6. Verify

Run `npm test` and `npm run lint`. Both must pass before you report the work as done.
In your summary, list the files you changed and the endpoints you added.
