# Lesson 48: Wire Claude into your stack

- **MCP:** The local, dependency-free `course-docs` server returns the project's API contract from one fixed Markdown file. It has no network access or write tool. Project settings allow only `mcp__course-docs__read_api_reference`. No credentials are needed.
- **Skill:** The project skill covers Express route structure, store boundaries, 400/404 conventions and tests. Its description uses the course's own words: Express route, API endpoint, validation, and API error response.
- **Command:** `/route-check users` is a review-only checklist; its one argument names the route to check. Each result has a status, location, and reason.
- **Hook:** After a Write, Edit, or MultiEdit to a JavaScript file inside `routes/`, the hook runs `node --check` and brings syntax failures back to Claude. It does not change any files or run for unrelated paths. Exit 2 reports the error after the edit; it does not undo the edit.
- **Headless smoke test:** From the project root, a signed-in Claude Code user can run `claude -p "Call the course-docs API reference tool once. Report the documented health endpoint. Do not make edits." --strict-mcp-config --mcp-config .mcp.json --tools "" --allowedTools "mcp__course-docs__read_api_reference" --max-turns 3`. Only the named read-only tool is pre-approved; built-in tools are disabled.

## Local verification

Verified the repository and independent local fixtures with Node. The fixture exercises the actual stdio MCP initialization, discovery and API reference result, rejects attempts to pass a file path or use other tools, and invokes the exact configured hook on both valid and invalid route syntax. It confirms the project allowlist contains only the read-only MCP tool. The hook fixture does not change any tracked application file.

The initial offline run did not send model requests. See the follow-up verification below.

## Follow-up verification, December 12, 2026

In a scoped Claude Code 2.1.345 headless session, the read-only documentation MCP tool returned the documented GET /health endpoint and its 200 response. Claude then discovered and loaded the course-api-route skill without naming it in the prompt, and invoked the route-check command for users. The command reviewed router ownership, store access, request validation, response conventions and test coverage without changing application code. Only the expected MCP tool, Skill, Read and one disposable fixture path were requested. The live hook was checked separately in the interactive run below. Direct fixture tests for the hook and MCP still passed in the offline run documented above.

A Claude Code 2.1.345 interactive run wrote the intentionally malformed disposable routes/kodree-live-hook-proof.js. The actual PostToolUse:Write event launched node .claude/hooks/check-route-syntax.cjs and returned status 2 with the message Route syntax check failed after the edit. Fix the edited route before continuing. The fixture was removed after recording the result; no route source changed.
