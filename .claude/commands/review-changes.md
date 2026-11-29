---
description: Review branch changes against the Course API checklist
argument-hint: "[base-ref or path, default: main]"
allowed-tools: Bash(git diff:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read
---

Review the changes on this branch against the project's conventions from `CLAUDE.md`. Don't edit any files

Scope: `$ARGUMENTS`. If it's empty, compare against `main`. If it's a branch or commit, use it as the base. If it's a path, review only that path against `main`

1. Run `git log --oneline <base>..HEAD` and `git diff <base>...HEAD` (add `-- <path>` for a path) to see what changed
2. Check each changed route and store file against this checklist:
   - [ ] All data access goes through `db/store.js`, so routes hold no state
   - [ ] One router per resource, mounted in `server.js` under its base path
   - [ ] Bad input returns `400`, a missing record returns `404`
   - [ ] Every error body has the shape `{ "error": "message" }`
   - [ ] New or changed behavior has tests in `tests/` that call `store.reset()` before each test
   - [ ] `docs/api.md` matches the endpoints and status codes
3. Run `npm test` and `npm run lint`

Report back in this format:
- **Summary**: one or two sentences on what the change does
- **Checklist**: each item above marked ✅, ❌ or n/a, with `file:line` for every ❌
- **Tests / lint**: pass or fail, with the failing output if any
- **Suggestions**: optional, at most 3, ordered by importance
