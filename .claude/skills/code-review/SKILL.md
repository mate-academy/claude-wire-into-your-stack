---
name: code-review
description: Review code changes, git diffs, or pull requests for this Express API repository, checking routes, tests, error responses, bugs, security risks, and readability. Use when the user asks to review code, check a diff, or audit changes before committing.
---

# Code Review Skill

When reviewing code or git diffs in this Express API repository, always follow this structure:

1. **Summary**: 1-2 sentences describing what the change does.
2. **Repository-Specific Checks**:
   - **Routes (`routes/`)**: Verify request input validation, appropriate HTTP status codes, and clean separation from data access (`db/store.js`).
   - **Error Responses**: Confirm errors return a consistent JSON error structure with proper status codes (e.g., 400, 404, 500) and never expose internal stack traces.
   - **Tests (`tests/`)**: Check that route or logic changes include or update corresponding tests covering both success paths and error cases.
3. **Critical Issues (Must Fix)**: Bugs, security vulnerabilities, or exposed secrets.
4. **Suggestions (Nice to Have)**: Readability, naming, or maintainability improvements.
5. **Checklist**:
   - [ ] No hardcoded secrets or credentials
   - [ ] Route validation and JSON error responses are consistent
   - [ ] Tests cover the modified behavior
   - [ ] Changes stay focused on a single concern

Keep feedback concise, specific (reference file names and lines), and actionable.
