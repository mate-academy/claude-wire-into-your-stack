# Lesson 48: Wire Claude into your stack

- **MCP:** The local, dependency-free `course-docs` server returns the project's API contract from one fixed Markdown file. It has no network access or write tool. Project settings allow only `mcp__course-docs__read_api_reference`. No credentials are needed.
- **Skill:** The project skill covers Express route structure, store boundaries, 400/404 conventions and tests. Its description uses the course's own words: Express route, API endpoint, validation, and API error response.
- **Command:** `/route-check users` is a review-only checklist; its one argument names the route to check. Each result has a status, location, and reason.
- **Hook:** After a Write, Edit, or MultiEdit to a JavaScript file inside `routes/`, the hook runs `node --check` and brings syntax failures back to Claude. It does not change any files or run for unrelated paths. Exit 2 reports the error after the edit; it does not undo the edit.
- **MCP-only headless smoke test recipe:** From the project root, a signed-in Claude Code user can run `claude -p "Call the course-docs API reference tool once. Report the documented health endpoint. Do not make edits." --strict-mcp-config --mcp-config .mcp.json --tools "" --allowedTools "mcp__course-docs__read_api_reference" --max-turns 3`. Only the named read-only tool is pre-approved; built-in tools are disabled.

## Local verification

Verified the repository and independent local fixtures with Node. The fixture exercises the actual stdio MCP initialization, discovery and API reference result, rejects attempts to pass a file path or use other tools, and invokes the exact configured hook on both valid and invalid route syntax. It confirms the project allowlist contains only the read-only MCP tool. The hook fixture does not change any tracked application file.

The initial offline run did not send model requests. See the follow-up verification below.

## Follow-up verification, December 12, 2026

The MCP-only recipe above is a minimal reproduction for the docs tool, not the command used to verify the other features. In a separate scoped Claude Code 2.1.345 headless session with the documentation MCP tool and built-in Skill and Read tools available, the read-only documentation MCP tool returned the documented GET /health endpoint and its 200 response. Claude then discovered and loaded the course-api-route skill without naming it in the prompt, and invoked the route-check command for users. The command reviewed router ownership, store access, request validation, response conventions and test coverage without changing application code. No application code was changed; the disposable fixture write was handled in the separate interactive verification below. The live hook was checked separately in the interactive run below. Direct fixture tests for the hook and MCP still passed in the offline run documented above.

A Claude Code 2.1.345 interactive run wrote the intentionally malformed disposable routes/kodree-live-hook-proof.js. The actual PostToolUse:Write event launched node .claude/hooks/check-route-syntax.cjs and returned status 2 with the message Route syntax check failed after the edit. Fix the edited route before continuing. The fixture was removed after recording the result; no route source changed.

## Exact permissions used in the December 13 live run

From the project root with Claude Code 2.1.346, I ran:

```powershell
$prompt = 'Use the project documentation MCP tool once to report the documented GET /health status. For this Express API route review, discover the relevant project skill without me naming it. Then invoke the project route-check command for users through the Skill tool. Use only the repository files needed. Do not edit anything.'
claude -p $prompt --model haiku --strict-mcp-config --mcp-config .mcp.json --setting-sources project --permission-mode dontAsk --tools 'Read,Skill' --allowedTools 'Read,Skill,mcp__course-docs__read_api_reference' --max-turns 8 --max-budget-usd 0.25 --output-format stream-json --verbose
```

The exact CLI preapproval list was `Read,Skill,mcp__course-docs__read_api_reference`. The init event listed only those three tools: `Read,Skill` were the only enabled built-ins, and strict MCP config loaded only the read-only project docs server. `dontAsk` did not add permissions. Edit, Write, MultiEdit, Bash, Glob, web tools, and other MCP servers were not available. The tool trace explicitly rejected attempts to use Glob and Bash; neither executed.

The live run called the docs MCP and reported the documented GET /health response (200). It then invoked `Skill` with `skill=route-check` and `args=users`. The trace confirmed the command launched, but its tool result contained only the launch acknowledgment. Claude then read the relevant route, store, server, and test files and returned the review; it did not execute the tests. This run did not separately invoke `course-api-route`; the earlier discovery check and live interactive Write-hook check are reported separately above. The process exited 0 and left the working tree unchanged.

The offline Node verifier checks the wiring and fixtures without model requests. It does not stand in for the live MCP or command trace, the earlier skill discovery, or the separate live interactive hook event.
