---
description: Review my uncommitted changes (or a branch diff) against this project's rules before I commit
argument-hint: "[base branch, e.g. main]"
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(npm test:*), Bash(npm run lint:*)
---

Review my changes before I commit them.

1. If a base branch was given ("$ARGUMENTS"), look at `git diff $ARGUMENTS...HEAD` plus anything uncommitted. If nothing was given, look at `git status` and `git diff HEAD`.
2. Check every changed file against this project's rules from CLAUDE.md:
   - routes only read and write data through `db/store.js`
   - ids converted with `Number(req.params.id)`
   - input validated in the route; errors are JSON `{ "error": "..." }` with 400 for bad input and 404 for not found
   - one route file per resource, mounted in `server.js`
   - CommonJS and single quotes, no new dependencies
   - new or changed endpoints have tests (happy path, 404, 400) and an entry in `docs/api.md`
3. Run `npm run lint` and `npm test`.
4. Reply in this format and nothing else:
   - **Verdict:** ready to commit / needs fixes
   - **Problems:** numbered, each with file:line and the fix (or "none")
   - **Tests / lint:** pass or fail, one line each

Don't change any files. This is a review only.
