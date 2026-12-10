---
description: Read-only review of current changes against the API contract, validation, tests, and docs
argument-hint: "[optional scope, e.g. routes/users.js or a branch name]"
allowed-tools: Read, Grep, Glob, Bash(git status:*), Bash(git diff:*), Bash(git log:*)
---

Perform a read-only review. Do not edit, create, or delete any files, and do not run git commands that change state.

Scope: $ARGUMENTS

If the scope above is empty, review all uncommitted changes (`git status`, `git diff`, and `git diff --staged`). If it names a path, only review that path. If it names a branch or commit range, use `git diff <range>`.

Check the changes for:

1. **API contract.** Routes match `docs/api.md`: method, path, request fields, status codes, and response shape. Report any endpoint that is missing from the docs or documented differently from the code.
2. **Validation and errors.** Input is checked before the store is used, `400` for bad input and `404` for missing records, and every error body is `{ "error": "..." }`.
3. **Data access.** Routes use `db/store.js` and hold no state of their own.
4. **Tests.** New or changed endpoints have tests for success, `400`, and `404` in `tests/`. Point out untested branches.
5. **Documentation.** `docs/api.md` is updated for every changed endpoint.
6. **Project conventions.** Compare against CLAUDE.md.

Output format:

- Start with a one-line verdict: no issues, or the number of issues found.
- List each finding as `file:line — problem — suggested fix`. Put the most serious first.
- End with a short list of what you checked and what you could not check.

Do not apply any fixes. Only report them.
