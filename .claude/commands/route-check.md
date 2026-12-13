---
description: Run a review-only checklist against a Course API route.
argument-hint: "[route name or path]"
---

Review the Course API route described by `$ARGUMENTS`. If no route is provided, ask which route to review. Read the relevant router, tests, and the documented API contract. Check these items:

1. Router ownership and use of the store.
2. Validation, status codes, and the JSON error shape.
3. Test coverage for success and relevant failure cases.

Return one Pass, Fail, or Not applicable line per check with the file location and a short reason. Do not modify files, change settings, create a pull request, or publish anything.
