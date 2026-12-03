---
name: add-endpoint
description: Use when adding a new HTTP endpoint or changing an existing one in this Express API — any new or modified route in routes/*.js, such as "add DELETE /users/:id", "add a PATCH route", "add a /posts resource", or "change what GET /users returns". Applies this project's route pattern (store helper, 400/404 handling, { error } JSON, supertest tests, docs/api.md). Not for edits that don't touch a route.
---

# Adding or changing an endpoint in the Course API

Every route in this project follows the same shape. Follow these steps in order so a new endpoint looks like the existing ones in `routes/users.js`.

## 1. Data access goes through `db/store.js`
- Routes never hold or mutate state directly. If the endpoint needs new data behaviour, add a small helper to `db/store.js` and export it.
- Helpers return `undefined` (not throw) when a record is missing. The route turns that into a 404.
- A new resource gets its own array, seed data in `seed()`, and a reset that `reset()` covers, so the tests can start clean.

## 2. The route in `routes/<resource>.js`
- One file per resource, exporting an `express.Router()`. A new resource is mounted in `server.js` under its base path.
- Start with a one-line comment: `// METHOD /path — what it does.`
- Parse ids with `Number(req.params.id)`.
- **Validate first:** bad or missing input → `res.status(400).json({ error: '…' })`.
- **Missing record:** `res.status(404).json({ error: '<Thing> not found' })`.
- **Success:** `200` with the resource, `201` for a create, `204` with no body for a delete.
- Always `return` the response. Errors are always JSON shaped `{ "error": "message" }`, never plain text or HTML.

```js
// DELETE /users/:id — remove a user, or 404 if it doesn't exist.
router.delete('/:id', (req, res) => {
  const removed = store.deleteUser(Number(req.params.id));
  if (!removed) {
    return res.status(404).json({ error: 'User not found' });
  }
  return res.status(204).end();
});
```

## 3. Tests in `tests/<resource>.test.js`
- Use `node:test`, `node:assert` and `supertest` against `require('../server')`.
- Keep `test.beforeEach(() => store.reset());` so tests don't leak state.
- At minimum, cover the success case, the 404 case, and each 400 case the route validates.

## 4. Docs in `docs/api.md`
- Add or update the endpoint's section: method and path, what the body needs, and every status code it can return.

## 5. Check before finishing
- Run `npm run lint` and `npm test`. Both must pass.
- Briefly tell the user which files changed and which status codes the endpoint returns.
