# Notes

## MCP server: `fetch`

### Which server did you connect?
I connected the reference **fetch** MCP server (`mcp-server-fetch`). It runs locally as a stdio process through `uvx mcp-server-fetch`.
It is registered at **project scope** in `.mcp.json` at the repo root, so it is committed with the repo. Everyone who opens this project in Claude Code gets the same server after they approve it once.

### Why is it useful here?
This is an Express API built with Node's built-in test runner and ESLint. The fetch server lets Claude pull **current API reference pages** into the session on demand. It downloads a URL and converts the HTML to Markdown, so Claude doesn't have to rely on memory. Examples:
- Express docs (`express.Router`, `req`/`res`, middleware) when adding or changing files in `routes/`
- Node.js `node:test` and `assert` docs when writing tests in `tests/`
- ESLint rule docs when `npm run lint` flags something
- HTTP status code references (e.g. `400` vs `404`) to back the error-handling conventions in `CLAUDE.md`

### What did your permission rule allow?
`.claude/settings.json` contains:

```json
{ "permissions": { "allow": ["mcp__fetch__fetch"] } }
```

- It pre-approves exactly one tool: `fetch` on the `fetch` server (`mcp__<server>__<tool>`). Claude can retrieve web pages without asking for permission each time.
- It is **read-only** in effect: the tool only retrieves a URL and returns its content. It doesn't edit files, run commands or change anything in the project. Other tools still prompt as usual.
- Because it lives in the committed `.claude/settings.json`, the rule applies to the whole team. Personal overrides go in `.claude/settings.local.json`, which is gitignored.
- Caveats: the rule doesn't limit which URLs can be fetched, and that includes localhost and internal network addresses. Fetched page content is untrusted input, not instructions.
