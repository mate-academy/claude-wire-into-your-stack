# Notes: wiring Claude into the course API

## Server: Context7 (`.mcp.json`)
Context7 serves current library documentation, so Claude can check Express 4 behaviour instead of relying on memory. It is a remote HTTP server with no key and nothing to install, so it works the same on Windows, macOS and Linux. Queries are sent to a third party, so no code or secrets belong in them.

The allow rule names its two read-only tools, `resolve-library-id` and `query-docs`, not the whole server. Claude Code applies the rule only after you accept the workspace trust prompt, and asks you to approve the server on first use.

Used for: checking how to send a `204 No Content` response. The answer was `res.status(204).end()`.

## Skill: `add-endpoint`
Every endpoint here follows the same path: store helper, route with validation and the `{ "error": "message" }` shape, tests, `docs/api.md`. The description names the trigger (adding or changing an endpoint, with two example requests) and what it is not for (questions, reviews, tooling, CI).

Checked: "Add DELETE /users/:id to the API." loaded the skill without naming it. "What does GET /health return?" did not. The endpoint from that test is not in this branch.

## Command: `/review-changes [base-ref]`
Reviews the current changes against the conventions in `CLAUDE.md` before a pull request. It is worth a shortcut because the same checklist applies to every change. `$ARGUMENTS` picks the base to compare with (default `origin/main`). The prompt says not to edit files.

## Hook: lint after edits
`PostToolUse` on `Edit|Write`, running `.claude/hooks/lint-edited.js`. It **reacts**: after Claude edits a file that `npm run lint` covers, it runs `eslint --fix` on that file. If errors remain it exits 2, which hands them back to Claude. It is written in Node so it needs no `jq` or shell features. It needs `npm ci` first and says so if ESLint is missing. It does not see files written by shell commands; CI still catches those.

Checked: writing `module.exports = missingThing;` to a file in `routes/` made the hook report `no-undef`.

## Headless run
```
claude -p "Compare docs/api.md with the handlers in routes/ and server.js. List every mismatch in method, path, body or status code, with file:line. If there are none, say so. Do not edit anything." --allowedTools "Read,Grep,Glob"
```
Only reading tools are pre-approved. `Edit`, `Write`, `Bash` and the MCP tools are not, so an unattended run cannot change files or run commands. Result: no mismatches. It did note that `PUT /users/:id` accepts an empty `name` while `POST /users` rejects one.
