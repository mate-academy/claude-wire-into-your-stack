# NOTES: wiring Claude into the course API

## Server (MCP)
The official filesystem server (`docs` in `.mcp.json`), limited to `./docs`, so Claude can read the API reference. It needs no credentials. `permissions.allow` pre-approves only `read_text_file`, `list_directory` and `search_files`. Leaving a tool off that list does not block it: Claude may still ask to use it. The writing tools (`write_file`, `edit_file`, `move_file`, `create_directory`) are blocked by a separate `permissions.deny` rule.

## Skill
`express-route` captures how an endpoint is built here: store helper first, validation and `{ "error": "message" }` in the route, status codes, tests and `docs/api.md`. The description names the actions ("add, extend or modify a route, endpoint or resource") and the HTTP verbs so it fires on endpoint work, and excludes general questions about the code.

## Command
`/review-route $ARGUMENTS` reviews one route file against the project checklist and reports PASS or FAIL with `file:line`. It is read-only, and saves retyping the same checklist on every change.

## Hook
`PostToolUse` on `Write|Edit` runs `.claude/hooks/lint.js`, which lints the edited `.js` file. It reacts rather than prevents: the file is already written, and exit code 2 sends the ESLint errors back to Claude to fix.

## Headless run
The task and its scope:

```
claude -p "Check that docs/api.md matches routes/ and list any mismatches" --allowedTools "Read,Grep,Glob"
```

Only reading and searching are pre-approved, so it cannot edit files or run commands.

## What was checked
Each check ran as a `claude -p` session on a throwaway copy of the project.

| Check | Result |
|---|---|
| Server | `docs` connected. Claude read `api.md` with `mcp__docs__read_text_file` and listed the endpoints. A first try at the wrong path failed, then it used `docs/api.md`. |
| Command | `/review-route users` reported PASS on 4 items and FAIL on tests: no test for `GET /users/:id` returning 200, `POST` returning 400 or `PUT` returning 400. |
| Skill | "Add a DELETE /users/:id endpoint", without naming the skill, triggered `express-route`. Claude changed the store, route, tests and docs; 7 tests passed and lint was clean. |
| Hook | The `PostToolUse` hook fired inside the session: exit code 2 with `'unused' is assigned a value but never used` for `routes/health.js`. It also caught an unused helper during the skill run. |
| Headless | The command above reported that `docs/api.md` matches `routes/`. It only read files. The copy still held the changes from the two previous checks. |

The copy was not a trusted folder, so Claude Code ignored the `permissions.allow` entries in these runs. They do not show the allow rule itself in effect.

The changes made during the checks stayed in the copy; none are part of this branch.
