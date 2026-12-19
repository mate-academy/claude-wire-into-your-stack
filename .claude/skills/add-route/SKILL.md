---
name: add-route
description: Use when adding, changing or removing an HTTP endpoint or resource in this Express API, for example "add DELETE /users/:id", "create a products resource" or "validate the email on POST /users". Covers the route file, db/store.js, status codes, the error shape, tests and docs/api.md. Not for explaining or reviewing existing code, or for tooling, CI or dependency changes.
---

# Adding or changing an endpoint

## 1. Data: `db/store.js`
- Routes never hold state. Add a helper here and export it.
- A missing record makes the helper return `undefined` (or `false` for a delete). The route turns that into `404`.
- A new resource needs its own array and ID counter, both reset in `seed()`, so `reset()` keeps tests independent.

## 2. Route: `routes/<resource>.js`
- One file per resource, exporting an `express.Router()`. Mount a new one in `server.js` under its base path.
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Convert IDs with `Number(req.params.id)`.
- Validate input before calling the store, and `return` on every response inside a handler that has more than one.

| Case | Response |
| --- | --- |
| Read or update succeeded | `200` with the record or list |
| Created | `201` with the new record |
| Deleted | `204` with no body |
| Bad input | `400` `{ "error": "message" }` |
| Record missing | `404` `{ "error": "User not found" }`, naming the resource |

Errors are always JSON in the `{ "error": "message" }` shape.

## 3. Tests: `tests/<resource>.test.js`
- `node:test`, `node:assert` and `supertest` against `require('../server')`.
- Keep `test.beforeEach(() => store.reset());`.
- Name each test `METHOD /path does what`.
- Cover the success case and every `400` and `404` the endpoint can return. For errors, assert the `error` body as well as the status.

## 4. Docs: `docs/api.md`
Add or update the endpoint's entry: what it does, the required body, and each status code.

## 5. Check
Run `npm test` and `npm run lint`. Both must pass, as CI runs them on every pull request.
