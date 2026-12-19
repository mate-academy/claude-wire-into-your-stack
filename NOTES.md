# Notes

## MCP server
I connected Context7 at project scope (`.mcp.json`). It gives Claude current library documentation, so code for Express, ESLint or supertest does not rest on possibly outdated training data. My permission rule in `.claude/settings.json` allows only its two read-only tools, `resolve-library-id` and `query-docs`, to run without a prompt.

## Skill
`add-route` captures how an endpoint is added or changed here: the store helper, the route file, status codes and the error shape, tests, `docs/api.md`, then `npm test` and `npm run lint`. To make it fire, the description starts with "Use when adding, changing or removing an HTTP endpoint or resource" and quotes realistic requests such as "add DELETE /users/:id". It also says when not to fire: explaining or reviewing code, tooling, CI and dependency changes.

## Command
`/check-conventions [path]` reviews the branch's changes, or a given path, against a six-point convention checklist, then runs tests and lint. It is worth a shortcut because it is a long review I would repeat before every pull request, and it returns the same report format each time without editing files.

## Hook
A `PostToolUse` hook on `Edit|Write` runs ESLint on the edited file if it is within the `npm run lint` scope. It reacts rather than prevents: the change is already on disk, and exit code 2 sends the errors back to Claude to fix.

## Headless run
I ran `claude -p` to compare `docs/api.md` with the code and report mismatches without changing anything. It found three.

```bash
claude -p "Compare docs/api.md with the actual behaviour of server.js, routes/ and db/store.js. List every mismatch (method, path, status code, request or response shape) with file:line evidence. If there are none, say so. Do not propose or make changes." \
  --tools "Read,Grep,Glob" \
  --allowedTools "Read(./**)" \
  --permission-mode dontAsk \
  --setting-sources project \
  --strict-mcp-config \
  --max-budget-usd 0.50 \
  --output-format json < /dev/null
```

What is locked down:
- **Tools:** only `Read`, `Grep` and `Glob` exist in the session, so no shell, edits or web access.
- **Paths:** reading is pre-approved only inside the project.
- **Prompts:** `dontAsk` denies anything that would need approval.
- **Configuration:** user and local settings are not loaded, and no MCP servers are connected.
- **Cost:** capped at $0.50.
