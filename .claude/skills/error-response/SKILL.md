---
name: error-response
description: Formats error responses in this Express API in the project's standard shape — `res.status(<code>).json({ error: '<message>' })` — with the right status code (400 for bad input, 404 for a missing record) and consistent message wording. Use when adding or changing a route in routes/, adding input validation, handling a record that doesn't exist, reviewing or fixing an inconsistent error response, or writing tests that check error status codes and bodies.
---

# Error responses

Every error this API returns is JSON in exactly one shape:

```json
{ "error": "message" }
```

No other keys (`message`, `code`, `details`, `status`), no plain-text bodies, no `res.sendStatus()` for errors.

## Pattern

Return the response directly from the route handler, using `return` so the handler stops:

```js
return res.status(400).json({ error: 'name and email are required' });
return res.status(404).json({ error: 'User not found' });
```

## Choosing the status code

| Situation | Status | Where it happens |
|-----------|--------|------------------|
| Missing, empty, or invalid input in `req.body` / `req.params` / `req.query` | `400` | In the route, **before** calling `db/store.js` |
| The store returns `undefined` for the requested id | `404` | In the route, **after** calling `db/store.js` |

Validate first, then look up: a request with bad input gets `400` even if the record would also be missing. The store never sends responses or throws for "not found". It returns `undefined`, and the route turns that into a `404`.

## Message wording

Match the existing messages in `routes/users.js`:

- Missing record: `'<Resource> not found'`, e.g. `'User not found'` (resource capitalized, singular)
- Required fields: `'<field> is required'`, `'<a> and <b> are required'` (all needed) or `'<a> or <b> is required'` (at least one needed). Use the field names exactly as they appear in the request body.
- Lowercase start unless the message begins with a resource name. No trailing period. Short and specific.
- Never put stack traces, internal ids, or raw exception text in the message.

## Tests

For each new error path, add a test in `tests/` (Node's `node:test` + `supertest`, with `store.reset()` in `beforeEach`) that checks both the status and the body:

```js
test('POST /users returns 400 when email is missing', async () => {
  const res = await request(app).post('/users').send({ name: 'Grace' });
  assert.equal(res.status, 400);
  assert.deepEqual(res.body, { error: 'name and email are required' });
});
```

## Checklist

- [ ] Body is exactly `{ error: '<message>' }`
- [ ] `400` for bad input, checked before the store call
- [ ] `404` when the store returns `undefined`
- [ ] `return` before `res.status(...)`
- [ ] Message follows the wording rules above
- [ ] Test covers the status code and the body
- [ ] `npm test` and `npm run lint` pass
