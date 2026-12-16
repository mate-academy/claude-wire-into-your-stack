---
name: express-endpoint
description: Use when adding, changing or removing an HTTP endpoint or resource in this Express course API (anything under routes/, e.g. "add DELETE /users/:id", "add a /posts resource", "make PUT validate email"). Applies the project's route conventions - one router file per resource mounted in server.js, all data through db/store.js, 400/404 validation with { "error": "message" } bodies, a supertest test per behaviour, and a matching docs/api.md entry. Not for general questions, refactors outside routes, or non-HTTP code.
---

# Writing an endpoint in this API

Follow these steps for any endpoint change. They encode the conventions in `CLAUDE.md`
and the patterns already used in `routes/users.js` and `tests/users.test.js`.

## 1. Data access goes through `db/store.js`

- Routes never hold state. If the endpoint needs a new data operation, add a helper
  to `db/store.js` (e.g. `deleteUser(id)`) and export it.
- A helper that looks up a missing record returns `undefined` (or `false` for a delete);
  the route turns that into a 404.
- If you add a new resource, seed it in `seed()` so `store.reset()` keeps tests isolated.

## 2. The route file

- One file per resource in `routes/<resource>.js`, exporting an `express.Router()`.
- A new resource is mounted in `server.js`: `app.use('/<resource>', <resource>Router);`.
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Convert path ids with `Number(req.params.id)`.
- Validate input first and `return` early:
  - bad or missing input → `res.status(400).json({ error: '<field> is required' })`
  - record not found → `res.status(404).json({ error: '<Resource> not found' })`
- Success codes: `200` with the record for reads/updates, `201` with the record for
  creates, `204` with no body (`res.status(204).end()`) for deletes.
- Every error body is JSON in exactly the shape `{ "error": "message" }`. Never send
  plain text or a different key.

Template:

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
- Keep `test.beforeEach(() => store.reset());` at the top of the file.
- Write one test for the happy path and one for each error branch you added
  (400 and/or 404). Assert the status code, and for errors `res.body.error`.

## 4. Docs

- Add or update the endpoint in `docs/api.md` under its resource heading, in the same
  style: method + path heading, one sentence on behaviour, status codes.

## 5. Check

Run `npm test` and `npm run lint`; both must pass before you report the change as done.
