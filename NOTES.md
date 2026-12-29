# Notes: wiring Claude into the project

## Server (MCP)
A filesystem server (`docs`, version pinned) pointed at `docs/`, so Claude can check work against the API reference. It needs no key. The permission rule allows only `read_text_file`, `list_directory` and `search_files`; its write tools are not pre-approved. In a test run its allowed directory was `docs/` only, and Claude used it to read `api.md`.

## Skill
`add-route` captures how an endpoint is written here: store access, `400`/`404`, the `{ "error": "message" }` shape, tests and docs. The description names the triggers (adding or changing an endpoint, files in `routes/`) and excludes read-only questions. Asked to "Add a GET /users/count endpoint", without naming the skill, Claude used it.

## Command
`/check-route <name>` reviews one route against `CLAUDE.md` and `docs/api.md` without editing. It is a check worth repeating before every commit. On `users` it found that `PUT` accepts empty and `null` values.

## Hook
It reacts: `PostToolUse` on `Edit|Write` runs ESLint on the edited JavaScript file and returns any warning or error to Claude. A file with an unused variable triggered it. It can also fire between two related edits, which the second edit then clears. It needs `npm install` first.

## Headless run

    claude -p "Compare docs/api.md with the code in routes/ and list any differences in behaviour or status codes. Do not change anything." \
      --tools "Read,Grep,Glob" --allowedTools "Read,Grep,Glob" \
      --permission-mode default --strict-mcp-config

It only needs to read and search. `--allowedTools` alone was not enough: my user settings default to auto mode, and the first run sent requests to the app. `--tools` removes every other built-in tool, `default` mode overrides my auto setting, so other tool use needs explicit approval, and `--strict-mcp-config` loads no MCP servers. The second run used only `Read`, `Grep` and `Glob`.

It found that the documented status codes match the code, but malformed JSON and unknown routes return HTML errors, and `PUT` saves empty or `null` values. These are left unfixed, since this project does not change the app.
