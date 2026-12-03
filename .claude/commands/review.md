---
description: Review this branch's changes against the Course API checklist
argument-hint: "[base branch, default: main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Bash(git status:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on the current branch against the base branch given below. If none was given, use `main`.

1. Run `git log --oneline <base>..HEAD` and `git diff <base>...HEAD` to see what changed.
2. Check every changed route, store helper and test against this project's checklist (from CLAUDE.md):
   - All data access goes through `db/store.js`. No route holds state.
   - Input is validated in the route: bad input → `400`, missing record → `404`.
   - Every error response is JSON shaped `{ "error": "message" }`.
   - One route file per resource, mounted in `server.js`.
   - New or changed behaviour has tests (success, 404 and 400 cases) that use `store.reset()` in `beforeEach`.
   - `docs/api.md` matches what the routes actually do.
3. Run `npm run lint` and `npm test`, and report the results.
4. Report findings grouped as **Must fix**, **Should fix** and **Looks good**. Give each finding a `file:line` and one sentence on why it matters. Don't edit any files: this command only reviews.

Base branch: $ARGUMENTS
