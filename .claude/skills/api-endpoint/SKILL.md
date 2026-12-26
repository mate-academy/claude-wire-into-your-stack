---
name: api-endpoint
description: How this repo adds or changes an HTTP endpoint - route, validation, store helper, tests and docs/api.md together. Use when asked to add a route, endpoint or resource, support a new method on /users or /health, or change what an existing endpoint accepts, returns or rejects. Not for explaining code, reviewing a diff, or edits that leave requests and responses unchanged.
---

# Adding or changing an endpoint

An endpoint here is four things that move together: the route, the store helper, the tests and `docs/api.md`. A change that touches only one of them is not finished.

## 1. Route

- One file per resource in `routes/`, exporting an Express router. A new resource also needs one line in `server.js`: `app.use('/<resource>', <resource>Router);`
- Put a one-line comment above each handler, the way `routes/users.js` does: `// GET /users/:id - fetch one user, or 404 if it doesn't exist.`
- Convert the id with `Number(req.params.id)` before you pass it to the store.
- Check in this order, and `return` each response:
  1. bad input: `400`
  2. missing record: `404`
  3. success: `200`, or `201` when a record was created
- Every error is `{ "error": "message" }` and nothing else. Reuse a message that already exists (`User not found`) before you write a new one.

## 2. Data

Routes never hold state. If the store has no helper for what you need, add one to `db/store.js` that returns the record, or a falsy value when it does not exist, so the route can answer `404`.

## 3. Tests

In `tests/<resource>.test.js`, with `node:test`, `node:assert` and `supertest`:

- keep `test.beforeEach(() => store.reset());` at the top of the file
- name the test after the request and the outcome: `DELETE /users/:id returns 404 for a missing user`
- write one test for the success and one for each error the route can return, and assert the body as well as the status

## 4. Docs

Update `docs/api.md` in the same change: a `### METHOD /path` heading under its resource, what the body takes, and every status it can return.

## Before you say it is done

Run `npm test` and `npm run lint`, and report what they printed. If a rule above did not fit this endpoint, say which one and why.
