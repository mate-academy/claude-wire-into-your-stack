---
description: Review a file against this project's conventions (read-only)
argument-hint: <file-path>
allowed-tools: Read, Grep, Glob
---

# Review a file against project conventions

Target file: `$ARGUMENTS`

## Before you start
- If `$ARGUMENTS` is empty or only whitespace, stop and ask the user which file to review. Do not guess a file.
- If the path does not exist, say so clearly (e.g. "File not found: <path>") and stop. Do not review a similarly named file instead.
- This command is strictly read-only. Do not edit or create files. Do not run `git add`, `git commit`, `git push`, or any other command that changes the working tree, index, or repository.

## Gather context
1. Read the target file in full.
2. Read `CLAUDE.md` for the project's commands, architecture, and conventions.
3. Read the files the target depends on or is checked against. Which ones to read depends on the type of target:
   - A route in `routes/`: also read `server.js` (mounting), `db/store.js` (data access), and the matching `tests/<resource>.test.js`.
   - `db/store.js`: also read the routes that call it and their tests.
   - A test file: also read the route and store code it exercises.
   - Any other file: read what it imports and what imports it.
4. If the `express-route` skill applies (route, store, or route test work), follow its conventions as well.

## What to check
- **Potential bugs:** wrong logic, unhandled edge cases (NaN ids, `null` or empty values, missing body), missing `return` after sending a response, mutation of shared state, off-by-one or type mismatches.
- **Input validation:** whether input is validated in the route before the store is called, whether the rules match the neighbouring handlers (POST uses a truthiness check, PUT uses a partial-update `=== undefined` check), and whether bad input returns `400`.
- **Error handling:** `404` for missing records, JSON errors in the shape `{ "error": "message" }`, short messages in the style of the existing ones, and paths that could throw and return a non-JSON 500.
- **Architectural violations:** the project conventions in `CLAUDE.md`. These are one route file per resource, mounted in `server.js`. All data access goes through `db/store.js`, and routes never hold state. Handlers are synchronous arrow functions with a one-line `// METHOD /path — what it does.` comment. Every branch uses `return res...`.
- **Missing test coverage:** whether each route or function has a success test and a test for each error path (400 and 404). Check that error tests assert the `{ error }` body and that success tests assert the relevant body fields. Tests should use `node:test`, `node:assert`, and `supertest`, with `test.beforeEach(() => store.reset())`.

## Rules for findings
- Do not change existing validation rules or behavior in your suggestions unless they are actual bugs. Say so when a suggestion would change behavior.
- Only mark something **Confirmed** if you verified it by reading the code, meaning you can point to the exact lines that cause it. Anything that depends on something you did not check (a library version, runtime behavior, intent) is a **Recommendation**, and you should say what is unverified.
- Do not run the app, the tests, or the linter unless the user asks. State that you did not run them.
- Do not pad the report. If a category has nothing, write "None found".

## Output format
Start with one line: the file reviewed and the files you read for context.

Then two sections.

### Confirmed issues
For each finding:
- **`<file>:<line>`** — short title
  - **Problem:** what is wrong and why, with the category (bug, validation, error handling, architecture, or test coverage).
  - **Suggested fix:** the concrete change.

### Recommendations
Same layout, for improvements, risks you could not fully verify, and style or convention nits. Say what is unverified for each.

Finish with a one-line summary count (e.g. "2 confirmed issues, 3 recommendations") and a note that no files were modified.
