---
description: Review the current branch's changes against this project's conventions (read-only)
argument-hint: [base-ref, default main]
allowed-tools: Bash(git diff:*), Bash(git status:*), Bash(git log:*), Bash(npm test), Bash(npm run lint), Read, Grep, Glob
---

Review the changes on the current branch against this project's checklist. This is a read-only review: do not edit, stage or commit anything.

Base ref: `$1` if given, otherwise `main`.

## Gather
1. Run `git status --short` and `git log --oneline <base>..HEAD`.
2. Run `git diff <base>...HEAD` for committed changes, and `git diff HEAD` for uncommitted ones. Read any changed or new file in full when the diff alone is not enough.
3. Run `npm test` and `npm run lint` and note the results.

## Checklist
Check every changed route, store and test file against the rules in `CLAUDE.md`:
- One route file per resource, mounted in `server.js` under its base path.
- All data access goes through `db/store.js`; routes never hold state.
- Input is validated in the route: 400 on bad input, 404 when a record is missing.
- Error responses are JSON `{ "error": "message" }`.

And against the stricter rules in `.claude/skills/add-resource-route/SKILL.md`:
- `:id` converted with `Number()`, with 400 on `NaN`.
- Type checks, not just presence checks; `null` and wrongly typed values rejected on updates.
- 200 for reads and updates, 201 for create.
- Handlers under 30 lines, with extracted validation helpers.
- Store changes keep seed data and `reset()` correct, and new helpers are exported.
- Tests use `node:test` and supertest, call `store.reset()` in `beforeEach`, and cover the happy path, 400 (including a missing body and a wrongly typed field), and 404.

If the diff contains no route, store or test changes (for example only docs or config), say so and review it only for obvious mistakes. The report still ends with the `npm test` and `npm run lint` results.

## Scope of findings
- Do not report untracked or uncommitted files as findings. If the working tree is not clean, add a single "Working tree" line listing what is uncommitted, and no per-file findings about them. This only limits findings: the final `npm test` and `npm run lint` results are still required in every case, including a dirty working tree.
- Skip purely cosmetic issues (whitespace, trailing newlines, formatting) unless they make `npm run lint` fail.

## Report
Group findings under these headings, omitting any that are empty:
- **Must fix**: breaks a `CLAUDE.md` convention or is a bug.
- **Should fix**: violates a skill rule or leaves a test gap.
- **Fine**: one line on what was checked and passed.

Give each finding a `file:line` reference and a one-sentence reason. End with the `npm test` and `npm run lint` results, stated exactly (pass or fail, with counts). The test and lint results always come last and take precedence over any rule that limits what else to report. Do not pad the report: if nothing is wrong, say so.
