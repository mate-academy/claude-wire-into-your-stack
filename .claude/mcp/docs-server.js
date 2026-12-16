#!/usr/bin/env node
// Starts the filesystem MCP server, limited to the project's docs/ folder.
// .mcp.json runs this with `node` so the same config works on Windows, macOS
// and Linux: on Windows, npx is a .cmd file that needs a shell to start,
// elsewhere it doesn't.

const { spawn } = require('node:child_process');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..', '..');

const child = spawn(
  'npx',
  ['-y', '@modelcontextprotocol/server-filesystem', 'docs'],
  {
    cwd: projectRoot, // so "docs" always means <project>/docs
    stdio: 'inherit', // MCP talks over stdin/stdout, so pass them straight through
    shell: process.platform === 'win32',
  }
);

child.on('error', (err) => {
  process.stderr.write(`Could not start the docs MCP server: ${err.message}\n`);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) process.kill(process.pid, signal);
  else process.exit(code ?? 0);
});

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => child.kill(sig));
}
