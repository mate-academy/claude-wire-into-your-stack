Review the route file at `$ARGUMENTS` against this project's checklist. If no path was given, stop and ask for one.

Read `$ARGUMENTS`, `server.js`, `db/store.js`, and `CLAUDE.md` first. Then check each item:

1. One resource per file: the file exports an Express router and is mounted in `server.js` under its base path.
2. No state in the route: every read and write goes through `db/store.js`. Flag any module-level arrays, objects, or counters.
3. Input validation: every handler that takes a body validates required fields and returns `400` with `{ "error": "..." }` on bad input.
4. Missing records: every handler that looks up an id returns `404` with `{ "error": "..." }` when the record does not exist.
5. Error shape: every error response is JSON in the form `{ "error": "message" }`. Flag plain-text or differently shaped errors.
6. Ids: path ids are converted with `Number(req.params.id)` before they reach the store.
7. Tests: a matching `tests/<resource>.test.js` exists and covers the happy path, `400`, and `404`.

Output a short report:
- One line per item: PASS, FAIL, or N/A.
- For each FAIL, give `file:line`, what is wrong, and the smallest fix.
- End with a one-sentence verdict.

Do not edit any files. This is a read-only review.
