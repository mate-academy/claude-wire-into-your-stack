---
name: add-api-route
description: 'Use when adding, changing or removing an HTTP endpoint in this Express API (a route handler in routes/*.js), for example "add DELETE /users/:id", "add a PATCH route", "add a new resource like /notes". Covers the store function, the route, the error format, the tests and docs/api.md together. Not for changes that only touch tests, docs, config or CLAUDE.md.'
---

# Adding or changing an API route

Every endpoint here is built the same way. Follow these steps in order.

## 1. Data access goes in the store first
- Add or change a function in `db/store.js` and export it. Routes never hold or touch data directly.
- Name it like the existing ones (`listUsers`, `getUser`, `createUser`, `updateUser`): verb + resource.
- Return the item, or `undefined` when it isn't found, so the route decides the status code.
- For a delete, add `deleteUser(id)` (verb + resource) that removes the record and returns `true`, or `false` if no record had that id.

## 2. The route
- Existing resource: add the handler to its file in `routes/`. New resource: new file `routes/<resource>.js` exporting an Express router, plus one `app.use('/<resource>', ...)` line in `server.js`.
- Convert ids with `Number(req.params.id)` before calling the store.
- Validate input in the route, before calling the store. Bad or missing input: `400`. Unknown id: `404`.
- Errors are always JSON with one key: `res.status(404).json({ error: 'User not found' })`. No plain-text errors, no extra fields.
- Success: `return res.json(item)` for reads and updates, `return res.status(201).json(item)` for creates, `return res.status(204).end()` for deletes.
- Match the file's style: single quotes, CommonJS `require`, a comment above each handler like `// DELETE /users/:id — what it does.`

## 3. Tests
- Add tests to `tests/` with `node:test`, `node:assert` and `supertest` against `require('../server')`.
- Keep the `test.beforeEach(() => store.reset())` pattern so every test starts from the two seeded users.
- Cover at least: the happy path, the 404 path, and the 400 path for bad input.

## 4. Docs
- Add or update the endpoint in `docs/api.md`, in the same format as the others (method + path heading, what it returns, the error cases).

## 5. Removing things
- **A DELETE endpoint** (deleting a record): store function as in step 1, then the route returns `404` with `{ error: 'User not found' }` when the store returns `false`, and `204` with no body when it worked. Test the `204`, a follow-up `GET` of the same id returning `404`, and `404` for an id that never existed. Document it in `docs/api.md`.
- **Retiring an endpoint** (taking a route out of the API): delete its handler from the route file, delete the store function if nothing else calls it, delete its tests, and delete its section in `docs/api.md`. If it was the last route in a file, delete the file and its `app.use` line in `server.js`. Search for the path and the store function name afterwards so nothing still points at them.

## 6. Check
- `npm test` and `npm run lint` must both pass before you call it done.
