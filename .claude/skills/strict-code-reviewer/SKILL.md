---
name: strict-code-reviewer
description: Reviews code changes for style rules, edge cases, and maintainability. Use whenever asked to review a PR, diff, or code snippet.
---

# Instructions
1. Check all modified files against project conventions.
2. Flag anti-patterns using the "Use X, Not Y" format.
3. Keep feedback concise and actionable.

# Project Conventions
- One route file per resource in `routes/`; mount it in `server.js` under its base path.
- All data access goes through `db/store.js`; routes never hold state directly.
- Validate input in the route and return `400` on bad input, `404` when a record is missing.
- Error responses are JSON in the shape `{ "error": "message" }`.

# Output Format
- **Summary**: One-sentence overview of the change.
- **Required Changes**: Bullet list of blocking issues.
- **Suggestions**: Optional improvements.
