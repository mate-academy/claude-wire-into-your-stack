# Project 3 Notes

## 1. MCP server: Fetch (project-scoped)

- Configured in `.mcp.json` at the project root, so it is shared with the repo and scoped to this project only: `uvx mcp-server-fetch` over stdio.
- **Why Fetch:** it lets Claude read external web pages (documentation, references) and convert them to text, with no API keys or accounts needed. That fits an Express API project that often needs to check official docs.
- **Permission rule:** `.claude/settings.json` allows only `mcp__fetch__fetch`. The tool just reads pages, so it is read-only and runs without a prompt each time. Nothing else is pre-approved.
- **Tested:** the Fetch server was tested against the official Express routing documentation and returned the page content.

## 2. Skill: `api-review`

- Lives in `.claude/skills/api-review/SKILL.md`.
- **Purpose:** a read-only review of the Express API against the contract in `docs/api.md`. It checks paths, methods, status codes (`400`/`404`), request validation, response shapes and the `{ "error": "message" }` error format, plus the `CLAUDE.md` conventions. Findings are grouped High/Medium/Low with `file:line` and a suggested fix. It never changes files unless asked.
- **Automatic activation:** the `description` field names the triggers (review, audit or check API routes, status codes, response shapes, or whether code matches the documented contract), so Claude loads the skill on its own when a request matches.
- **Tested:** the skill was triggered automatically by a matching request, without being invoked by name.

## 3. Custom command: `/api-check`

- Lives in `.claude/commands/api-check.md`.
- **What it does:** runs the same read-only contract review on demand. It reads `CLAUDE.md` and `docs/api.md`, inspects `server.js`, `routes/` and `db/store.js`, compares the documented GET/POST/PUT behavior with the code, and reports findings by severity. It ends with a list of what was found consistent. Any text after the command is passed in as `$ARGUMENTS`.
- **Tested:** the command was executed and produced the report.

## 4. Hook: lint after edits

- Configured in `.claude/settings.json`.
- **Event:** `PostToolUse`
- **Matcher:** `Edit|Write`, so it fires after Claude edits or creates a file.
- **Command:** `cmd /c npm run lint` (the `cmd /c` wrapper is for Windows). This runs ESLint after every change so lint problems show up straight away.
- **Tested:** the hook was registered and triggered after file creation. The initial run failed because ESLint dependencies were missing. Dependencies were installed and the Windows command was updated to `cmd /c npm run lint`. Manual lint execution passed.

## 5. Headless task

Command:

```bash
claude -p "Read routes/users.js and docs/api.md. Summarize the documented and implemented behavior of GET /users/:id, including its success response and missing-user behavior. Do not modify any files." --allowedTools "Read"
```

- `-p` runs Claude in non-interactive (headless) mode: it takes the prompt, does the task, prints the result and exits, with no chat session. This makes it usable in scripts and CI.
- `--allowedTools "Read"` restricts the task to reading files. Claude can't edit files or run commands, so the task can't change anything.
- **Task:** compared the documented behavior of `GET /users/:id` in `docs/api.md` with the implementation in `routes/users.js`, including the success response and what happens when the user is missing.
- **Result:** Claude returned a summary with file and line references.
- **No files were modified.**
