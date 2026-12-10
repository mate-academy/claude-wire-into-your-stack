---
name: express-route
description: Implement, modify, or review an Express API route in this project (files in routes/, their mounting in server.js, their store.js helpers, and their tests in tests/). Use when asked to add, change, fix, or review an endpoint such as GET/POST/PUT/DELETE on a resource. Do not use for general JavaScript questions, Git operations, documentation-only tasks, or work unrelated to API routes.
---

# Express route conventions

Follow the conventions this project already uses. Match the style of `routes/users.js`, `db/store.js`, and `tests/users.test.js`. Do not refactor existing code or add new architecture unless asked.

## Structure and registration
- One file per resource in `routes/<resource>.js`. It creates `express.Router()` and exports it with `module.exports = router`.
- Mount the router in `server.js` under its base path, e.g. `app.use('/users', usersRouter)`. Keep `express.json()` applied once globally, before the routers.
- Use relative paths inside the router (`/`, `/:id`) and synchronous arrow-function handlers `(req, res) => {}`.
- Put a one-line comment above each handler: `// METHOD /path — what it does.`
- Always `return res...` in every branch, including early exits and the final response.
- Keep the `require.main === module` guard around `app.listen` and keep exporting `app`.

## Data access
- Routes never hold state. All reads and writes go through helper functions in `db/store.js`.
- Add new data operations as plain functions in `store.js` and export them. Look-ups and updates return `undefined` when the record is missing.
- Routes turn `undefined` from the store into a 404.
- Convert id params with `Number(req.params.id)` before calling the store.

## Input validation
- Validate in the route handler, before calling the store.
- POST: required fields are checked with a truthiness test, e.g. `if (!name || !email)`.
- PUT: a partial update. Require at least one updatable field, checked with `=== undefined`. Only the provided fields are changed, and the store applies only the fields that are not `undefined`. Preserve this behavior.
- Don't change existing validation rules while working on something else.

## Status codes
- `200` for reads and updates, `201` for create.
- `400` for bad or missing input.
- `404` when the record is missing.

## Error responses
- Always JSON in the shape `{ "error": "message" }`, e.g. `res.status(404).json({ error: 'User not found' })`.
- Messages are short sentences, in the style of the existing ones ("User not found", "name and email are required").

## Tests
- Add tests to `tests/<resource>.test.js` using `node:test`, `node:assert`, and `supertest` against the exported `app` from `../server`.
- Keep `test.beforeEach(() => store.reset())` so each test starts from the seed data.
- Name tests flatly: `test('METHOD /path <behavior>', async () => {...})`.
- Assert on `res.status` and the relevant body fields.
- For each new or changed route, cover the success case and every error path it has (400 and 404). Assert the `{ error }` body for error cases.
- Run `npm test` and `npm run lint` after changes.

## Reviewing a route
Check it against the sections above: file and mount location, store-only data access, validation before store calls, correct status codes, `{ error }` JSON bodies, `return` in every branch, and matching tests.
