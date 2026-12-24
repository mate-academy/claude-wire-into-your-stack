# Notes

## MCP server and permissions

I connected the credential-free `fetch` MCP server in `.mcp.json` so teammates can pull up-to-date Express, Node.js, or HTTP specification docs directly from the project. In `.claude/settings.json`, `permissions.allow` scopes access strictly to the read-only `mcp__fetch__fetch` tool alongside `npm test` and `npm run lint` instead of blanket-allowing the entire server.

## Project skill

I added `.claude/skills/express-route-pattern/SKILL.md` to capture the repository's repeated pattern: one file per resource in `routes/`, all state access in `db/store.js`, `400` on missing/invalid fields, and `404` on unknown IDs. The `description` explicitly targets Express API routes, request validation, error responses, and `db/store.js` helpers so it triggers automatically on route work without firing on unrelated tasks.

## Custom command

I added `.claude/commands/review-route.md` (invoked as `/review-route <path>`) using `$ARGUMENTS`. It turns the project's recurring route review checklist into a single shortcut without retyping the rules each session.

## Hook

I configured a `PostToolUse` hook in `.claude/settings.json` matching `Edit|Write` that runs `npm run --silent lint`. It reacts after edits so style or syntax issues are caught immediately before changes are committed.

## Headless run

I scoped a headless task with `claude -p "List the routes in routes/ and summarize their status codes" --allowedTools "Read,Grep,Glob"`. Only read-only tools are allowed so the unattended run cannot modify files, execute arbitrary shell commands, or push changes.
