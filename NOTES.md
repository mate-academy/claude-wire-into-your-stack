# NOTES

## MCP server: `fetch`

Added a credential-free fetch MCP server for pulling in API reference docs
(e.g. Express/Node docs) while working in this repo.

**Choice:** [`fetch-mcp`](https://www.npmjs.com/package/fetch-mcp) (npm, run via `npx -y fetch-mcp`).

**Why this one:**
- No API key / auth required — just does HTTP GET and converts HTML to
  Markdown, which is all that's needed to read an API reference page.
- Runs via `npx`, which is already available in this environment (no `uv`/`uvx`
  or Python tooling installed, so the official Python-based
  `mcp-server-fetch` reference server wasn't a fit without extra setup).
- Ruled out alternatives that need credentials, e.g. `tavily-mcp` (requires a
  Tavily API key for search).
- Ruled out heavier browser-automation fetchers (e.g. `fetcher-mcp`, which
  drives Playwright) since a plain HTTP fetch is sufficient for reading
  reference pages and has a smaller footprint.

**Scope:** added with `claude mcp add fetch -s project -- npx -y fetch-mcp`,
which writes to the project-level `.mcp.json` (checked into git) rather than
user/local config, so the whole team gets the same server automatically when
they open this repo in Claude Code.
