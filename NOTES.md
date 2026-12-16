# Notes: wiring Claude into this project

## 1. Server (MCP)
I connected the filesystem MCP server (`@modelcontextprotocol/server-filesystem`), limited to the `docs` folder, at project scope in `.mcp.json`. It's useful because `docs/api.md` is the API reference, so Claude can check the code against the docs. It needs no key. The server has 16 tools and some of them can write files, so `.claude/settings.json` allows only two read-only tools: `mcp__docs__read_text_file` and `mcp__docs__list_directory`. Any other tool still asks first. I used it once to compare `docs/api.md` with `routes/users.js`, and it found gaps such as a bad id getting a 404 instead of a 400.

`.mcp.json` starts the server with `node .claude/mcp/docs-server.js`, a small launcher that runs `npx` the right way on each system. On Windows `npx` needs a shell to start, and elsewhere it doesn't. My first version used `cmd /c npx`, which only works on Windows. The review caught that, so I switched to the launcher, which works on Windows, macOS and Linux.

## 2. Skill
The `write-route` skill (`.claude/skills/write-route/SKILL.md`) captures how a route is written here: data only through `db/store.js`, check the id first (400), then the body (400), then a missing record (404), and errors shaped `{ "error": "message" }`. The description names the requests it's for ("add, change, fix or extend an API endpoint or route") with examples, and says what it's not for (docs-only, tests-only, config changes). I tested it by asking for a DELETE /users/:id plan without naming the skill, and Claude loaded `write-route` on its own.

## 3. Command
`/review-route METHOD /path` (`.claude/commands/review-route.md`) reviews one endpoint against the project's rules and `docs/api.md`, and reports only a short list of problems. It takes the endpoint through `$ARGUMENTS` and may only read files (`Read, Grep, Glob`). It's worth a shortcut because a full review prompt is long, and this one gives the same checks every time.

## 4. Hook
A `PreToolUse` hook on `Edit|Write` runs `.claude/hooks/block-env.js`. It prevents rather than reacts: it blocks Claude from creating or editing `.env` files, where secrets live, and allows `.env.example`. It's a Node script, so it works on Windows and macOS. I tested it by asking Claude to create a `.env` with a test key, and the hook blocked the write with its message.

## 5. Headless run
I ran the review command with nobody watching:

```
claude -p "/review-route GET /users/:id" --allowedTools "Read,Grep,Glob" --permission-mode dontAsk
```

It may only read and search files. `dontAsk` refuses any other tool instead of waiting for an answer, so nothing extra can run, even if my usual mode is more permissive. It printed two findings (no id check, and the docs missing the 200 and 400) and changed nothing.

The problems the server, command and headless run found are in the app's code. I left them alone, because this project sets up how Claude works and doesn't change the app.
