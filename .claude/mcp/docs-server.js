#!/usr/bin/env node
// Cross-platform launcher for the `docs` MCP server in .mcp.json.
// Native Windows can't start `npx` directly (it's a .cmd script), so the
// command runs through a shell there. macOS and Linux start it directly.
// The package version is pinned so every checkout runs the same server.

const { spawn } = require('child_process');
const path = require('path');

const PACKAGE = '@modelcontextprotocol/server-filesystem@2.4.2';
const PROJECT_ROOT = path.resolve(__dirname, '..', '..');

const child = spawn('npx', ['-y', PACKAGE, './docs'], {
  // Run from the project root and pass a relative path, so a root path
  // containing spaces never has to be quoted for the Windows shell.
  cwd: PROJECT_ROOT,
  // stdin/stdout carry the MCP protocol, so pass them straight through.
  stdio: 'inherit',
  shell: process.platform === 'win32',
});

child.on('error', (err) => {
  process.stderr.write(`docs-server: could not start ${PACKAGE} (${err.message})\n`);
  process.exit(1);
});

// Exit with the server's status so the client sees it stop.
child.on('exit', (code, signal) => process.exit(signal ? 1 : code ?? 0));

// Pass shutdown signals on to the server.
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => child.kill(signal));
}
