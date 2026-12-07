---
name: api-route
description: Use when adding or changing an HTTP route or endpoint in this Express API (a new GET/POST/PUT/PATCH/DELETE handler, a new resource under routes/, or different request validation or error responses). Not for questions that only explain existing code, or for tooling and config changes.
---

# Adding or changing a route

This project uses Express 4 with CommonJS. Check that any documentation you look up is for Express 4.

## Where code goes

- One file per resource in `routes/`, ending in `module.exports = router;`.
- Mount a new router in `server.js` under its base path.
- All data access goes through `db/store.js`. A route never holds state. A new resource needs its helpers there, and `reset()` must restore its seed data too.

## Validate in the route

Check input before calling the store.

- A required text field must be a string that is not empty after trimming: `typeof value !== 'string' || value.trim() === ''` is invalid.
- On an update, a field may be left out, but a field that is sent must pass the same check. At least one field is required.
- Do not copy the looser checks in older handlers (`!name`, `name === undefined`). If you notice them, tell the user; only change them when asked.

## Responses

- Success: `200`, or `201` with the created record.
- Bad input: `400`. Missing record: `404`.
- Every error is JSON: `res.status(400).json({ error: 'name is required' })`.
- `return` each response so the handler stops there.

## Tests

Add them to `tests/<resource>.test.js`, using `node:test`, `node:assert` and `supertest`, with `test.beforeEach(() => store.reset());`.

Cover each new or changed route:

- the success case
- each `400` case, including an empty string and a wrong type
- the `404` case, if the route takes an id

Assert the status and, for errors, the `error` message.

## Finish

1. Update `docs/api.md` to match the behaviour.
2. Run `npm test` and `npm run lint`, and report the results.
