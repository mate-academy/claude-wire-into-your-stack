---
name: add-api-endpoint
description: Use when adding or changing an HTTP endpoint in this Express API — a new route or HTTP method (GET/POST/PUT/PATCH/DELETE) on /users, or a whole new resource under routes/. Covers the route file pattern, db/store.js helpers, mounting in server.js, the { "error": "message" } error format with 400/404 codes, the node:test + supertest test file, and the docs/api.md entry. Not for changes that touch only tests, lint, CI, docs or config with no endpoint added or changed.
---

# Add or change an API endpoint

Every endpoint in this project is built the same way. Follow these steps in order. Copy the shapes below exactly, because the existing code and tests rely on them.

## 1. Data access goes in `db/store.js`

Routes never hold state. Add a small helper for each new read or write, export it, and seed any new collection inside `seed()` so that `reset()` restores it for the tests.

```js
function deleteUser(id) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return undefined;
  return users.splice(index, 1)[0];
}

module.exports = { listUsers, getUser, createUser, updateUser, deleteUser, reset };
```

- A helper returns `undefined` when the record is missing. It never throws, and the route turns `undefined` into a 404.
- New ids come from a `nextId` counter that `seed()` resets.

## 2. The route goes in `routes/<resource>.js`

There is one file per resource. Each file exports an `express.Router()` with relative paths (`'/'`, `'/:id'`). Put a one-line comment above every handler in the form `// METHOD /path — what it does.`

```js
// DELETE /users/:id — remove a user, or 404 if it doesn't exist.
router.delete('/:id', (req, res) => {
  const user = store.deleteUser(Number(req.params.id));
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.status(204).send();
});
```

Rules:
- Convert path ids with `Number(req.params.id)`.
- Validate the body in the route, before calling the store. If input is bad, `return res.status(400).json({ error: '<field> is required' })`.
- If a record is missing, `return res.status(404).json({ error: '<Resource> not found' })`.
- **Errors are always the JSON object `{ "error": "message" }`.** Don't send plain text or extra keys, and don't use `throw`.
- Success codes: `200` with `res.json(...)` for reads and updates, `201` for creates, `204` with `.send()` for deletes.
- `return` every response so that no handler can send twice.

## 3. A new resource is mounted in `server.js`

Only a new resource needs this step. A new method on an existing router does not.

```js
const ordersRouter = require('./routes/orders');
app.use('/orders', ordersRouter);
```

Keep the `require.main === module` guard as it is, because the tests import `app` without opening a port.

## 4. Tests go in `tests/<resource>.test.js`

Use Node's built-in runner with supertest. Don't use Jest or Mocha, and don't call `describe`.

```js
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../server');
const store = require('../db/store');

test.beforeEach(() => store.reset());

test('DELETE /users/:id removes the user', async () => {
  const res = await request(app).delete('/users/1');
  assert.equal(res.status, 204);
  const after = await request(app).get('/users/1');
  assert.equal(after.status, 404);
});

test('DELETE /users/:id returns 404 for a missing user', async () => {
  const res = await request(app).delete('/users/999');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'User not found');
});
```

- Name each test `'METHOD /path <expected behaviour>'`.
- Write one test for the success path, one for each 400 case and one for the 404 case. Each error test also asserts `res.body.error`.
- Seed ids `1` and `2` exist, and `999` never does.
- Add tests for an existing resource to its existing test file.

## 5. Document it in `docs/api.md`

Add a `### METHOD /path` entry under the resource's `##` section, in the order the routes appear in the file. Use one or two sentences that cover the body fields, the success code, and each error code with its cause. Match the wording of the entries already there.

## 6. Check before calling it done

```
npm test
npm run lint
```

Both must pass. CI runs the same two commands, plus `npm ci`.
