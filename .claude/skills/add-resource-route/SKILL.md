---
name: add-resource-route
description: Use when adding a new HTTP endpoint or a new resource to this Express API, e.g. "add a /posts endpoint", "add DELETE /users/:id", "create a products resource". Covers the route handler, store helpers, mounting, tests and API docs together. Not for changing tests, docs or lint config on their own
---

# Add a route to the Course API

Follow this recipe for every new endpoint so it matches the existing `routes/users.js`

## 1. Data access goes through `db/store.js`
- Add a small helper per operation (e.g. `listPosts`, `getPost`, `createPost`, `deletePost`) and export it
- Keep state in module-level variables inside the store, never in the route file
- For a new resource, put its seed data in `seed()` so `reset()` restores it for tests

## 2. Route file: one per resource in `routes/<resource>.js`
- `const router = express.Router();` … `module.exports = router;`
- A one-line comment above each handler: `// METHOD /path — what it does`
- Parse ids with `Number(req.params.id)`
- Validate input first → `400` with `{ error: '<field> is required' }`
- Record not found → `404` with `{ error: '<Resource> not found' }`
- Success codes: `200` read/update, `201` with the created record, `204` with no body for delete
- Always `return res...` in early-exit branches

## 3. Mount it in `server.js`
- Only needed for a new resource: `app.use('/<resource>', <resource>Router);` next to the others

## 4. Tests in `tests/<resource>.test.js`
- `node:test` + `node:assert` + `supertest`, importing `../server` and `../db/store`
- `test.beforeEach(() => store.reset());`
- At least the happy path, the `400` case and the `404` case for each new handler

## 5. Docs in `docs/api.md`
- Add a `### METHOD /path` entry that lists the body fields and every status code it can return

## 6. Check
- `npm test` and `npm run lint` must both pass with no warnings
