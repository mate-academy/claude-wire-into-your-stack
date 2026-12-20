---
name: create-api-route
description: Use when the user asks to create, build, implement, add, or modify an Express API endpoint or resource in this repository. This includes creating a route file, adding HTTP handlers, registering routes in server.js, or extending an existing API resource. Do not use for general JavaScript tasks, code reviews, or unrelated changes.
---

# Create or extend an API route

Follow the patterns already in this repository. Do not introduce a new architecture.

## 1. Inspect first
Read these before changing anything:
- the relevant route file in `routes/` (for example `routes/users.js`)
- `server.js`
- `db/store.js`
- the matching test in `tests/` (for example `tests/users.test.js`)
- `docs/api.md`
- `CLAUDE.md`

## 2. Route file rules
- Use CommonJS: `require` and `module.exports`. No ES modules.
- Create the router with `express.Router()`.
- One file per resource, named lowercase and plural: `routes/<resource>.js`.
- Export the router: `module.exports = router;`
- Define paths relative to the base path (`'/'`, `'/:id'`), not `'/<resource>/...'`.

## 3. Register in `server.js`
- Import: `const <resource>Router = require('./routes/<resource>');`
- Mount: `app.use('/<resource>', <resource>Router);`
- Keep the existing order: `express.json()` stays before all routers. Do not add other middleware unless required.

## 4. Handler style
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Use early returns for responses, for example `return res.status(404).json({ error: '...' });`.
- Convert ids with `Number(req.params.id)`, as existing routes do.

## 5. Data access
- All data goes through `db/store.js`. Never keep application data or state in a route file.
- Add or extend store functions only when required. Match existing names (`listX`, `getX`, `createX`, `updateX`) and export them in the `module.exports` object.
- If you add new data, seed it in `seed()` and make sure `reset()` restores it, so tests stay isolated.

## 6. Validation and errors
- Validate inline in the handler. No validation libraries or new middleware.
- Invalid input: HTTP `400`. Missing record: HTTP `404`. Created: `201`.
- Error body is always JSON: `{ "error": "message" }`.
- Order: validate input, call the store, then check for a missing record.
- Do not invent new validation rules or change existing API behavior without a stated requirement.

## 7. Tests
- Put tests in `tests/<resource>.test.js`, following `tests/users.test.js`.
- Use `node:test`, `node:assert` and Supertest: `request(require('../server'))`.
- When tests touch mutable store data, add `test.beforeEach(() => store.reset());`.
- Use flat `test('<METHOD> /path <does what>', async () => { ... })` calls.
- Cover the success case and each relevant `400` and `404` case.

## 8. Docs
- Update `docs/api.md`: add or extend the resource's `##` section, with a `### METHOD /path` entry for each endpoint, including request body and status codes.
- Read `README.md`. Update it only if the new endpoint requires a matching README change.

## 9. Verify
- Run `npm test` and `npm run lint`.
- Report failures accurately, with the relevant output. Never claim success if either check fails.

## 10. Keep the change small
- Change only the files the requested route needs (typically: the route file, `server.js`, `db/store.js`, one test file, `docs/api.md`).
- Do not change dependencies (`package.json`, lockfile) or unrelated files.
