---
name: write-route
description: Use when adding or modifying an Express route or resource in this API — a new endpoint, a new routes/*.js file, or changes to validation or error responses.
---

# Writing routes in this project

Follow these steps for any new or changed route. `routes/users.js` is the reference implementation.

## 1. One file per resource
- Put the resource in `routes/<resource>.js`: create an `express.Router()` and `module.exports = router`.
- Mount it in `server.js` under its base path: `app.use('/<resource>', <resource>Router);` (see `server.js` where `/health` and `/users` are mounted).

## 2. Data access only through `db/store.js`
- Routes never hold state. Add any helpers you need (list/get/create/update) to `db/store.js` and export them.
- Store getters/updaters return `undefined` when a record is missing; the route turns that into a `404`.
- Ids are numbers: use `Number(req.params.id)`.

## 3. Handler pattern
- One-line comment above each handler: `// METHOD /path — what it does.`
- Destructure `req.body`, validate input first, then call the store.
- Use `return res...` in every branch so no handler falls through.

## 4. Status codes
| Situation | Status |
|---|---|
| Missing or invalid input | `400` |
| Record not found | `404` |
| Created a record | `201` |
| Everything else that succeeds | `200` |

## 5. Error shape
Always JSON: `res.status(n).json({ error: 'message' })`.

## 6. Tests
Add `tests/<resource>.test.js` using `node:test`, `node:assert`, and `supertest` against `require('../server')`. Call `store.reset()` in `test.beforeEach`. Cover the success, `400`, and `404` paths. See `tests/users.test.js`.

## 7. Docs
Add each endpoint to `docs/api.md` in the existing format: `### METHOD /path`, a sentence on behavior, then the status codes it can return.

## 8. Before you finish
Run `npm test` and `npm run lint`; both must pass.

## Worked example

```js
const express = require('express');
const store = require('../db/store');

const router = express.Router();

// GET /widgets/:id — fetch one widget, or 404 if it doesn't exist.
router.get('/:id', (req, res) => {
  const widget = store.getWidget(Number(req.params.id));
  if (!widget) {
    return res.status(404).json({ error: 'Widget not found' });
  }
  return res.json(widget);
});

// POST /widgets — create a widget. Requires name.
router.post('/', (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ error: 'name is required' });
  }
  const widget = store.createWidget({ name });
  return res.status(201).json(widget);
});

module.exports = router;
```
