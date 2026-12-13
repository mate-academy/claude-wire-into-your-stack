---
name: express-route
description: Use when adding or changing an Express route or endpoint in this repo (files in routes/, mounts in server.js, store functions in db/store.js, route tests, docs/api.md). Not for other kinds of work.
---

# Express route conventions

Follow these rules when adding or changing a route. Reference files: `routes/users.js`, `db/store.js`, `tests/users.test.js`, `docs/api.md`.

## Structure

- One router file per resource: `routes/<resource>.js`. Start with `const express = require('express');`, then `const router = express.Router();`, end with `module.exports = router;`.
- CommonJS only (`require` / `module.exports`); ESLint uses `sourceType: 'commonjs'`. Single quotes, semicolons.
- Mount new routers in `server.js` with `app.use('/<resource>', <resource>Router)`. Routes inside the file use relative paths (`'/'`, `'/:id'`).
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Handlers stay small: read input, validate, call the store, respond.

## Data access

- All data access goes through functions exported from `db/store.js`. Routes never hold or mutate data directly.
- If a route needs a new operation, add a function to `db/store.js` and export it.
- Store lookups return `undefined` when a record is missing; the route turns that into a 404.
- The store is in-memory; `store.reset()` restores the seed data (tests use it).

## Validation

- Validate input in the route, before calling the store.
- Convert path ids with `Number(req.params.id)`.
- Required body fields: destructure from `req.body` and reject with 400 if missing (`!name || !email`). For partial updates, reject when every field is `undefined`.
- Return early (`return res.status(...)...`) on failure; the success path comes last.

## Responses and errors

- Success: `return res.json(data)` for 200, `res.status(201).json(created)` for creates.
- Errors are JSON: `res.status(code).json({ error: 'message' })`. Never plain text or thrown errors.
- 400 for invalid or missing input (message names the fields, e.g. `'name and email are required'`); 404 when a record is missing (`'User not found'`).

## Tests

- Tests live in `tests/<resource>.test.js` and use `node:test`, `node:assert` and `supertest`. No Jest or Mocha.
- Import the app with `require('../server')` and call `request(app)`; never call `app.listen`.
- Use `test.beforeEach(() => store.reset())` so each test starts from the seed data.
- One `test('METHOD /path <behaviour>', async () => { ... })` per case: the success path plus each 400 and 404 path.
- A hook blocks edits to files in `tests/`; ask the user to add or change tests.

## Docs and checks

- Document every new or changed endpoint in `docs/api.md` (method, path, body, status codes), in the same style as the existing entries.
- Run `npm run lint` and `npm test`; CI runs lint, then tests, and both must pass.
