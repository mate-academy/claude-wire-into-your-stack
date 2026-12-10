---
description: Review the current changes against this project's conventions checklist
argument-hint: "[base ref, default: main]"
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on this branch against the project's conventions. This is a read-only review, so don't edit any files.

Base ref: "$ARGUMENTS". If that is empty, use `main`.

1. Run `git diff <base>`, which covers committed and uncommitted changes, and `git status --short` to find new untracked files. Read new files in full.
2. Read any unchanged code you need to judge a rule, such as `server.js` or `db/store.js`.
3. Run `npm test` and `npm run lint`.
4. Check every item below. Each item is Pass, Fail, or N/A if the change doesn't touch it. Item 8 can also be Not run. Judge what the code does as well as how it looks: a handler that never calls the store helper it needs fails rule 2.

## Checklist

1. **One route file per resource.** A new resource has its own file in `routes/`, which exports an `express.Router()` and is mounted in `server.js` under its base path.
2. **Data goes through the store.** Routes read and write only through helpers in `db/store.js`. Routes have no module-level arrays, objects or counters. Any new collection is seeded in `seed()`, so `reset()` restores it.
3. **Input is checked in the route.** Bad or missing input returns `400` before the store is called. A missing record returns `404`.
4. **Error format.** Every error is `res.status(<code>).json({ error: '<message>' })`. Errors are never plain text, `send('...')`, extra keys or thrown errors.
5. **Responses.** Success codes are 200 for reads and updates, 201 for creates and 204 for deletes. Every `res.*` call in a handler is `return`ed.
6. **Tests.** Changed or new endpoints have tests in `tests/<resource>.test.js` that use `node:test`, `node:assert` and supertest, with `store.reset()` in `beforeEach`. There is one test for the success path and one for each 400 or 404 case. Error tests assert `res.body.error`.
7. **Docs.** Each added or changed endpoint has a matching `### METHOD /path` entry in `docs/api.md`, with its status codes.
8. **Checks pass.** `npm test` and `npm run lint` both pass. Quote the failing test names or lint errors under `Fix`. If either command could not run, mark it **Not run** and give the reason. Don't guess what it would have reported.

## Output

Start with a one-line verdict: **Ready to merge** or **Needs changes (N failures)**.

Then give a table with the columns `# | Rule | Result | Where | Fix`. Fill in `Where` as `file:line` and `Fix` as one short sentence for every Fail. Leave both blank for Pass and N/A.

Stop after the table. Don't add a summary of the diff or praise.
