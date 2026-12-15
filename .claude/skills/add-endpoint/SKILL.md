---
name: add-endpoint
description: Add a new endpoint to this Express API (a new HTTP method and path under routes/). Use when asked to add, create or implement an endpoint or route, e.g. "add a DELETE /users/:id endpoint", "add an endpoint that returns ...", "add a route for ...". Not for reviewing, fixing or only testing an existing endpoint.
---

# Add an endpoint

Follow these steps in order. They match how `routes/users.js`, `db/store.js` and `tests/users.test.js` are already written.

1. **Pin down the endpoint.** Work out the method, path, request body or params, success status and response body, and which errors it can return. Ask if any of this is unclear before writing code.

2. **Store function first.** If the endpoint reads or writes data `db/store.js` has no helper for, add one there and export it. Routes never touch the data directly. Return `undefined` when a record is missing, as `getUser` does. A new kind of data also needs seeding in `seed()` so `reset()` covers it.

3. **Write the handler** in `routes/<resource>.js`, one router per resource:
   - A comment above it: `// METHOD /path — what it does.`
   - Convert ids with `Number(req.params.id)`.
   - Validate input first: `return res.status(400).json({ error: '<what is required>' });`
   - Missing record: `return res.status(404).json({ error: '<Thing> not found' });`
   - Success: `return res.status(201).json(item);` for a create, otherwise `return res.json(...)` (or `res.status(204).end()` when there is no body).
   - CommonJS and single quotes, like the rest of the code.

4. **Mount it** if it's a new resource: `require` the router in `server.js` and `app.use('/<resource>', <resource>Router);` next to the others.

5. **Test it** in `tests/<resource>.test.js` (add to the file if it exists): `node:test`, `node:assert` and `supertest` against `require('../server')`, with `test.beforeEach(() => store.reset());`. Cover the success case and every error status the handler returns. Never start a real server.

6. **Document it** in `docs/api.md` under its resource: `### METHOD /path`, then one or two sentences on the body, success status and each error status, in the same style as the existing entries.

7. **Check**: run `npm run lint` and `npm test`, fix any failure and repeat until both pass, since CI runs the same two commands.

8. **Report** the method and path, the files changed, and the lint and test results.
