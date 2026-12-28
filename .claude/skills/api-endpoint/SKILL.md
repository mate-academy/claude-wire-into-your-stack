---
name: api-endpoint
description: Adds or changes an HTTP endpoint in this Express API, covering the store helper, route, tests and docs/api.md together. Use when asked to add, extend or modify a route, endpoint or resource (GET, POST, PUT, PATCH, DELETE), even if only the behaviour is described, such as "let clients delete a user". Not for explaining or reviewing existing routes, or for changes that do not affect an endpoint.
---

# Add or change an endpoint

An endpoint is finished when all four parts agree. Work in this order.

## 1. Store: `db/store.js`

- Put all data access in a small named helper and export it. Routes never hold state.
- Return `undefined` when a record does not exist. The store knows nothing about HTTP.
- For a new resource, extend `seed()` so that `reset()` restores its data too.

## 2. Route: `routes/<resource>.js`

- Keep one router per resource. Mount a new one in `server.js` under its base path.
- Put a one-line comment above each handler: `// GET /users/:id — what it does.`
- Convert ids with `Number(req.params.id)`.
- Validate input first, then call the store, then handle a missing record.
- `return` every response in a handler that can respond more than once.

| Case | Status | Body |
| --- | --- | --- |
| Read or update succeeded | `200` | the record or list |
| Created | `201` | the new record |
| Deleted | `204` | empty, sent with `.end()` |
| Bad input | `400` | `{ "error": "name and email are required" }` |
| Missing record | `404` | `{ "error": "User not found" }` |

Errors always have exactly the shape `{ "error": "message" }`.

## 3. Tests: `tests/<resource>.test.js`

- Use `node:test`, `node:assert` and `supertest` against the exported `app`.
- Keep `test.beforeEach(() => store.reset());` at the top of the file.
- Name tests by method, path and outcome: `GET /users/:id returns 404 for a missing user`.
- Cover the success case and every error status the route can return. Assert the
  `error` message as well as the status.

## 4. Docs: `docs/api.md`

- Add or update a `### METHOD /path` section under the resource heading, listing the
  body fields and every status code.

## Finish

Run `npm run lint` and `npm test`, and report the results.
