---
description: Review uncommitted and branch changes against main using the project checklist
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(git merge-base:*), Bash(npm test:*), Bash(npm run lint:*), Read, Grep, Glob
---

Review all changes on this branch against `main`, plus anything uncommitted. Do not modify any files; this is a read-only review.

Optional extra focus from the user: $ARGUMENTS

## 1. Gather the changes

- `git status --short` for uncommitted and untracked files.
- `git diff main...HEAD` for committed branch changes.
- `git diff HEAD` for staged and unstaged changes.
- Read untracked files in full, and read changed files where the diff lacks context.

If there are no changes at all, say so and stop.

## 2. Check each item

For every item, report PASS, FAIL or N/A (nothing relevant changed), and for each FAIL cite `file:line` with a one-line explanation.

1. **Data access:** routes reach data only through functions exported from `db/store.js`. Fail if a route holds, imports or mutates data directly. A new operation must be a new store function.
2. **Invalid input:** every route that takes input returns `400` with a clear `{ "error": "..." }` JSON body for missing or invalid input. Fail on plain-text errors, thrown errors, wrong status codes or vague messages.
3. **Unknown ids:** every route that looks up by id returns `404` with `{ "error": "..." }` when the id does not exist (including non-numeric ids).
4. **Tests not edited:** existing tests in `tests/` must not be modified, weakened, skipped or deleted to make the code pass. Check the diff of `tests/`. Newly added test files or new test cases are fine; list them.
5. **Checks pass:** run `npm run lint`, then `npm test`. Report the result of each, and quote the failing output if either fails.

## 3. Report

- Start with a checklist table: item, PASS/FAIL/N/A.
- Then list the FAILs with `file:line` and a suggested fix.
- If `$ARGUMENTS` was given, add a short section covering that focus.
- End with a one-line verdict: ready to merge, or needs changes.
