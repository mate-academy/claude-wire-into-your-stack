#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a .js file in this project,
// run ESLint with --fix on that file. If errors remain, exit 2 so Claude sees
// the lint output and fixes it before moving on.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

let raw = '';
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0); // nothing usable on stdin: never block on a bad payload
  }

  const filePath = input?.tool_input?.file_path;
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = path.relative(projectDir, filePath);
  // Only lint files inside the project, and skip dependencies.
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).includes('node_modules')) {
    process.exit(0);
  }

  const result = spawnSync('npx', ['eslint', '--fix', rel], {
    cwd: projectDir,
    encoding: 'utf8',
    shell: process.platform === 'win32',
  });

  if (result.status === 0) process.exit(0);

  process.stderr.write(`ESLint found problems in ${rel} after --fix:\n${result.stdout}${result.stderr}`);
  process.exit(2);
});
