---
name: run-tests
description: Run the Course API test suite (npm test, Node's built-in test runner) and summarise any failures. Use when asked to run the tests, check whether tests pass, or find out why tests are failing.
---

# Run tests and summarise failures

## Steps

1. From the project root, run the suite with `npm test`. Capture the full output, including the exit code.
2. If every test passes, say so with the pass and total counts from the TAP/summary output. Stop there.
3. If any test fails, for each failing test report:
   - the test name and the file it is in (`tests/...`),
   - the assertion or error message, quoted briefly,
   - the most likely cause, based on the relevant source file (`routes/`, `db/store.js`, `server.js`). Read the source before guessing.
4. End with a short overall line: total tests, passed, failed, and the exit code.

## Rules

- Do not edit code or tests as part of this skill. Only report. If the user wants fixes, they will ask separately.
- Do not stop at the first failure. List all of them.
- If the command itself fails to start (for example, missing `node_modules`), say so and suggest `npm install` rather than trying to diagnose the tests.
- Keep the summary short. Put the raw error output only where it is needed to explain a failure.
