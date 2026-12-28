---
name: add-resource-route
description: Use when adding a new resource (a new REST collection such as orders, products or comments) to this Express Course API, i.e. a new route file with its store helpers, server.js mount, and tests. Not for changing routes that already exist or for non-route work.
---

# Add a resource route

Follow this every time a new resource is added. The reference implementation is
`routes/users.js`, `db/store.js` and `tests/users.test.js`. Read them first and
mirror their style.

## Steps

1. **Store helpers** in `db/store.js`. Routes never hold state.
   - Add a module-level array and a `nextId` counter for the resource.
   - Add `list<Resources>`, `get<Resource>(id)`, `create<Resource>(fields)`
     and, if needed, `update<Resource>(id, fields)`.
   - Seed a couple of records in `seed()` and make `reset()` restore them, so
     tests start clean.
   - Export the new helpers.
2. **Route file** `routes/<resources>.js`: one file per resource, exporting an
   `express.Router()`. Start each handler with a `// METHOD /path: summary`
   comment, as in `routes/users.js`.
3. **Mount** it in `server.js` with `app.use('/<resources>', <resources>Router)`.
4. **Tests** in `tests/<resources>.test.js` (see below).
5. **Verify**: run `npm test` and `npm run lint`, and fix anything they report.

## Route rules

- `:id` is a string. Convert it with `Number(req.params.id)`. If the result is
  `NaN`, return `400` (not `404`).
- Validate `req.body` in the route, not in the store. Check that required
  fields are present **and** are the expected type (for example non-empty
  strings). Presence alone is not enough. Return `400` on bad input.
- Return `404` when the record does not exist.
- Status codes: `200` for reads and updates, `201` for create.
- Every error is JSON in the shape `{ "error": "message" }`. Never send plain
  text or HTML errors.
- For updates, only accept the fields the resource defines, and reject
  `null` or wrongly typed values with `400` so they can't overwrite good data.
- Keep each handler under 30 lines. If validation grows, extract a named helper
  such as `validateNewOrder(body)` that returns an error message or `null`.
- Use `return res.status(...).json(...)` for early exits, as `users.js` does.

## Test rules

Use Node's built-in runner with `supertest`, exactly as `tests/users.test.js`:

- Imports: `node:test`, `node:assert`, `supertest`, `../server`, `../db/store`.
- `test.beforeEach(() => store.reset());`
- Test names read `METHOD /path does something`.
- Cover at minimum: list, get existing, get missing (404), create valid (201),
  create invalid (400), non-numeric id (400), and update existing, missing and
  invalid when an update route exists.
- Invalid-input tests must include a request with no body at all and a request
  where a field has the wrong type (for example a number instead of a string),
  for every required field, not just the first one.
- Assert on `res.status` and on the key body fields. For error cases also
  assert that `res.body.error` is a string.

## Done checklist

- [ ] Store helpers added, exported, seeded and reset
- [ ] Router file added and mounted in `server.js`
- [ ] Input validated, with `400`/`404` and `{ "error": ... }` responses
- [ ] Tests added in `tests/<resources>.test.js`
- [ ] `npm test` and `npm run lint` pass
