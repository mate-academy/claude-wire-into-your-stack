---
name: add-endpoint
description: Add a new endpoint or resource to the Course API, including validation, data access, tests and docs. Use when asked to add, create or extend a route (for example "add DELETE /users/:id" or "add a products resource").
---

# Add an endpoint

Settle the method, path, request body and responses first. Ask only if the request leaves one of these genuinely unclear.

## 1. Data access (`db/store.js`)

- All data goes through this file. Routes never hold state.
- Add any helper the route needs and export it. A lookup that finds nothing returns `undefined`.
- For a new resource, seed its data in `seed()` so `reset()` restores it for tests.

## 2. Route (`routes/<resource>.js`)

- One file per resource, exporting an Express router.
- For a new resource, mount the router in `server.js` under its base path.
- Convert id parameters with `Number(req.params.id)`.
- Return `400` for bad input and `404` for a missing record, as `{ "error": "message" }`.
- Use `201` when a record is created.
- Put a one-line comment above the handler, in the style of `routes/users.js`.

## 3. Tests (`tests/<resource>.test.js`)

- Use `node:test`, `node:assert` and `supertest`, as in `tests/users.test.js`.
- Call `store.reset()` in `test.beforeEach`.
- Cover the success case and every error status the endpoint can return.

## 4. Docs (`docs/api.md`)

- Add the method and path under the resource's heading, with the body, success response and error statuses.

## 5. Check

Run `npm test` and `npm run lint`. Fix any failures your change caused, and report the results.
