---
name: api-break-test
description: Try to break this API's endpoints with hostile requests (empty values, wrong types, malformed JSON, odd ids) and report where they violate the project's rules. Use when the user asks whether a route or endpoint is robust, reliable or ready for review, how it handles bad input, or asks to find validation or error-handling bugs in it ("чи надійний POST /users?", "перевір ендпоінт перед рев'ю"). Do not use for running the existing test suite, explaining code, or adding or changing an endpoint.
---

# API break test

Report only. Do not change routes, the store, tests or docs unless the user asks after seeing the report.

## 1. Scope

Use the endpoints the user named. Otherwise use those in route files changed against `main` (`git diff main --name-only -- routes db server.js`, plus untracked files). If nothing changed, use every endpoint.

Read the route file, `db/store.js`, the error and validation rules in `CLAUDE.md`, and `docs/api.md`. Expected results come from those rules, **not from what the code currently does**.

## 2. Write the cases

Make a JSON array, choosing cases that fit each endpoint:

- **Body:** missing, `{}`, one required field missing, `""`, `"  "`, `null`, number, object, array, very long string
- **Protocol:** malformed JSON, wrong `Content-Type`
- **Id:** missing record, `abc`, `0`, `-1`, `1.5`, `0x1`
- **State:** duplicate values, unknown extra fields, an attempt to set `id`
- **Control:** at least one valid request per endpoint, so a broken probe is noticed

```json
[
  { "name": "valid", "method": "post", "path": "/users", "body": { "name": "A", "email": "a@example.com" }, "expect": 201 },
  { "name": "empty name", "method": "put", "path": "/users/1", "body": { "name": "" }, "expect": 400 },
  { "name": "malformed JSON", "method": "post", "path": "/users", "raw": "{bad", "expect": 400 },
  { "name": "duplicate email", "method": "post", "path": "/users", "body": { "name": "A", "email": "ada@example.com" } }
]
```

`raw` sends text as is (`type` sets its Content-Type, default `application/json`). Leave out `expect` when no project rule decides the answer; never invent a rule such as unique emails.

## 3. Run

If `node_modules/` is missing, run `npm ci`. Run from the project root and pass the cases on stdin, so no file is written to the repo:

```bash
node .claude/skills/api-break-test/probe.js <<'CASES'
[ ...cases... ]
CASES
```

The probe works on the app in memory, resets the store before each case, and checks the status, the `{ "error": "message" }` shape of error responses, and that a rejected request changed no data. If a valid control case fails, find out why before trusting the rest.

## 4. Report

1. The table, with failures first.
2. For each failure: the impact in one sentence, the `file:line` responsible, and a ready-to-paste test in the style of `tests/users.test.js`. Group failures with one cause.
3. Under "Not decided by the project's rules", list `UNSPECIFIED` cases as questions for the team.
4. What was not checked. Do not call an endpoint secure; say only which cases it passed.
