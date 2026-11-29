---
name: add-route
description: Use whenever the user asks to add, create, change, or remove an API endpoint or route, such as "add a DELETE /users/:id endpoint", "new GET route for orders", or "update the PUT handler", in this Express API. Applies to files under routes/ and mounting in server.js. Covers the project's router layout, db/store.js data access, 400/404 error handling, the { "error": "message" } shape, supertest tests, and docs/api.md. Do not use for changes to db/store.js internals, CI, or lint config.
---

# Adding or changing a route in the Course API

This project has one router file per resource. Follow these steps in order.

1. **Router file.** One file per resource in `routes/` (for example `routes/users.js`). Export an Express router. Put a short comment above each handler that gives the method and path, as the existing routes do.
2. **Data access.** Read and write only through `db/store.js` (`store.listUsers()`, `store.getUser(id)`, and so on). Never keep state in the route file.
3. **Validation.** Check the request body in the route. Return `400` with `{ "error": "..." }` when required fields are missing or empty.
4. **Missing records.** Return `404` with `{ "error": "... not found" }` when a record with the requested id does not exist. Convert ids with `Number(req.params.id)`.
5. **Success.** Return `200` for reads and updates, `201` for creates, using `res.json(...)`.
6. **Mounting.** If the resource is new, mount its router in `server.js` under its base path. Do not mount routers anywhere else.
7. **Tests.** Add or extend `tests/<resource>.test.js` (Node test runner plus supertest). Call `store.reset()` in `beforeEach`. Cover the success case and at least one `400` or `404` case.
8. **Docs.** Update `docs/api.md` with the method, path, request body, and status codes.
9. **Verify.** Run `npm test` and `npm run lint`. Both must pass before you report the work as done.
