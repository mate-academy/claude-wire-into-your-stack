---
description: Check a route against the project rules and the API docs
argument-hint: <route name, e.g. users>
---

Review `routes/$ARGUMENTS.js`. If no name was given or the file does not exist, list the files in `routes/` and stop.

Compare it with the Conventions in `CLAUDE.md` and with its section in `docs/api.md`. Check:

- data access goes only through `db/store.js`
- input is validated, with `400` for bad input and `404` for a missing record
- errors are JSON shaped `{ "error": "message" }`
- status codes and behaviour match `docs/api.md`
- tests in `tests/` cover each endpoint

Report each problem with its file and line, or say that none were found. Do not edit any files.
