---
description: List the names of all tests in the project
argument-hint: "[filter]"
allowed-tools: Read, Glob, Grep
---

List the name of every test in this project.

- Search all `*.test.js` files under `tests/` for `test(...)` and `it(...)` calls. Do not run the tests.
- Group the names by file, in the order they appear, and give the total count.
- If a filter is given, list only the test names that contain it: $ARGUMENTS
