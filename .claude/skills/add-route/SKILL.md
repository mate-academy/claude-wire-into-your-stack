---
name: add-route
description: Use when adding or changing an HTTP endpoint or resource in this Express API, e.g. "add DELETE /users/:id", "let clients delete a user" or "create a products resource". Covers the store helper, route, mounting, tests and docs/api.md. Not for questions about existing routes.
---

# Add or change a route

Follow the conventions in `CLAUDE.md`. Use `routes/users.js` and `tests/users.test.js` as the models for style. Work through every step in order.

1. **Store:** Add or update the helper in `db/store.js` and export it. Return `undefined` when a record is missing. If you add a new collection, seed it in `seed()` so that `reset()` restores it.
2. **Route:** Add the handler in `routes/<resource>.js` with a one-line comment above it, such as `// GET /users/:id — fetch one user, or 404 if it doesn't exist.` Validate input before calling the store. Convert `:id` with `Number()` and let an id that matches nothing, including a non-numeric one, return `404` like the existing routes.
3. **Mount:** For a new resource only, require the router in `server.js` and mount it under its base path.
4. **Tests:** Add tests in `tests/<resource>.test.js`, and call `store.reset()` in `test.beforeEach`. Cover the success case and every error status the route can return. For errors, check both the status and the `{ "error": "message" }` body.
5. **Docs:** Update `docs/api.md` with the method, path, body, success status and error statuses.
6. **Check:** Run `npm test` and `npm run lint`. Fix any failures before you finish.

## Status codes

| Case | Status | Body |
| --- | --- | --- |
| Read or update succeeds | `200` | The record or list |
| Create succeeds | `201` | The new record |
| Delete succeeds | `204` | Empty |
| Input is missing or invalid | `400` | `{ "error": "message" }` |
| Record does not exist | `404` | `{ "error": "<Resource> not found" }` |
