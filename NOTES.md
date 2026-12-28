# Notes

## MCP server: fetch

**Which server did I connect?** The `fetch` MCP server (`mcp-server-fetch`), run locally over stdio with `uvx`. It is configured in the project's `.mcp.json`, so anyone who clones the repo gets the same setup.

**Why is it useful here?** It lets Claude read live web pages and get them back as markdown. For this Express API, that means checking `routes/users.js` against the current Express 4.x docs instead of relying on memory. That check turned up useful details, such as `express.json()` setting `req.body` to `{}` when there is no body, and the docs' warning that body values are untrusted and need type validation. One thing to watch: some doc URLs, such as the routing guide, serve Express 5 content, so the `/en/4x/` pages should be used for 4.x answers.

**What did the permission rule allow?** `.claude/settings.json` has `"allow": ["mcp__fetch__fetch"]`. This lets Claude call the fetch tool without asking each time. It covers only that one tool, so no other MCP tools, shell commands or file edits are pre-approved. The personal `.claude/settings.local.json` is gitignored and is not part of the shared config.
