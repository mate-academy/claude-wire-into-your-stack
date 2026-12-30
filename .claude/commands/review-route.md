---
description: Review a route file against this API's conventions, without editing it
argument-hint: <route file, e.g. routes/users.js>
---

Review `$ARGUMENTS` against this project's route conventions. Do not edit any files.

If no file was given, ask which file in `routes/` to review.

Use the `api-route` skill as the checklist. Read the route file, the `db/store.js` helpers it calls, its tests and its section of `docs/api.md`.

Check every endpoint for:
- Input validation, including empty strings, wrong types, a missing body and malformed JSON
- Status codes and the `{ "error": "message" }` shape
- Data access only through `db/store.js`
- Test coverage of success and each error status
- Docs that match what the code does

Report only problems you can point to, most serious first, each with `file:line`, the request that triggers it and a suggested fix. If there are none, say so.
