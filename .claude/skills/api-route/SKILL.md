---
name: api-route
description: How this Express API writes endpoints. Use when adding or changing an HTTP endpoint or resource in routes/ (e.g. "add DELETE /users/:id", "create a posts resource", "validate the email on POST /users"), including its validation, status codes and error responses. Not for questions about the API, documentation-only edits, test-only changes, or tooling.
---

# Writing an API route in this project

An endpoint is finished when the route, store helper, tests and docs all agree.

1. **Store** (`db/store.js`): put all data access in a named helper and export it. Routes never hold state. Helpers return `undefined` when a record is missing. If you add a collection, seed it in `seed()` so `reset()` restores it.
2. **Route** (`routes/<resource>.js`): one Express router per resource, with a one-line comment above each handler (`// GET /users/:id — ...`). Mount a new router in `server.js` under its base path.
3. **Validate before touching the store.** Convert ids with `Number(req.params.id)`.
4. **Tests** (`tests/<resource>.test.js`): use `node:test`, `node:assert` and `supertest`, with `test.beforeEach(() => store.reset())`. Cover the success case and every error status the handler can return, and assert the error body as well as the status.
5. **Docs** (`docs/api.md`): add or update the endpoint's entry, including its error statuses.
6. Run `npm run lint` and `npm test`.

## Responses

| Case | Status | Body |
|---|---|---|
| Read or update succeeded | 200 | the record or array |
| Created | 201 | the created record |
| Deleted | 204 | empty |
| Bad input | 400 | `{ "error": "name and email are required" }` |
| Record missing | 404 | `{ "error": "User not found" }` |

Errors are always `{ "error": "message" }`, with no other keys. Return early:

```js
const user = store.getUser(Number(req.params.id));
if (!user) {
  return res.status(404).json({ error: 'User not found' });
}
return res.json(user);
```

## Express 4

This repo uses Express 4, but the current Express docs describe version 5. In Express 4 a rejected `async` handler is not forwarded to the error handler, so catch the error and call `next(err)`. The store is synchronous, so prefer plain handlers.
