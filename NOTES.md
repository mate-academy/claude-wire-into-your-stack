# Notes

- **Server:** `fetch` MCP server (project scope, `.mcp.json`) to pull in API/reference docs; credential-free. The permission rule allows only `mcp__fetch__fetch`.
- **Skill:** `add-route` captures how routes are written here (router per resource, store-only data access, 400/404, JSON errors, tests, docs). Its description names adding/changing endpoints so it fires on those requests.
- **Command:** `/review-changes [focus]` reviews the diff against the CLAUDE.md checklist and runs lint and tests; worth a shortcut because it's run before every commit.
- **Hook:** PostToolUse on `Edit|Write` — reacts by running ESLint on edited JS files and feeding errors back to Claude.
- **Headless:** `claude -p "Run the test suite and summarize the results in 3 lines. Do not modify any files." --allowedTools "Bash(npm test)"`. Only `npm test` is pre-approved, so with nobody watching it can't edit files or run other commands. The first run failed because dependencies weren't installed (`supertest` not found); after `npm install` the rerun reported all 5 tests passing, with no files modified.
