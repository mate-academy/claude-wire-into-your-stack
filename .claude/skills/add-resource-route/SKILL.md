---
name: add-resource-route
description: Use when adding a new REST resource or endpoint group to this Express API (a new route file, new CRUD routes, or a new /something path such as /posts). Covers the route file, db/store.js helpers, mounting in server.js, tests, and docs/api.md. Not for changing existing handler logic, fixing bugs, or non-API tasks.
---

# Add a resource route

Follow every step. Read `routes/users.js`, `db/store.js` and `tests/users.test.js` first and copy their style.

## 1. Store helpers (`db/store.js`)
- Routes never hold state. Add the resource's data and helpers to `db/store.js`: an array plus a `nextId` counter, and functions such as `listX`, `getX(id)`, `createX`, `updateX`.
- `getX` and `updateX` return `undefined` when the record is missing.
- Add the new data to `seed()` and make sure `reset()` restores it, so each test starts clean.
- Export the new helpers.

## 2. Route file (`routes/<name>.js`)
- One file per resource. It creates `express.Router()`, requires `../db/store`, and exports the router.
- Add a one-line comment above each handler: `// METHOD /path — what it does.`
- Convert ids with `Number(req.params.id)`.
- Validate input in the route and return `400` when required fields are missing.
- Return `404` when the record doesn't exist, `201` for a successful create, and `200` otherwise.
- Every error response is JSON in the shape `{ "error": "message" }`. Use the style of existing messages: `'User not found'`, `'name and email are required'`.

## 3. Mount it (`server.js`)
- Require the router and mount it under its base path with `app.use('/<name>', <name>Router);`, next to the existing mounts.

## 4. Tests (`tests/<name>.test.js`)
- Use `node:test`, `node:assert` and `supertest`, importing `../server` and `../db/store`.
- Add `test.beforeEach(() => store.reset());`.
- Cover each status code a route can return: `200`, `201`, `400` and `404`.

## 5. Docs (`docs/api.md`)
- Add a section for each new endpoint: method, path, request body, and the status codes it returns, in the same format as the existing entries.

## 6. Verify
- Run `npm test` and `npm run lint`. Fix every failure before reporting the work as done.
