#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write): run `eslint --fix` on the JS file
// that was just edited. Anything ESLint cannot fix is sent back to Claude on
// stderr with exit code 2, so it gets fixed in the same turn.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(input).tool_input.file_path;
  } catch {
    return;
  }
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const rel = file ? path.relative(root, file) : '';
  const inScope = /^(server\.js|routes|db|tests)(\/|$)/.test(rel) && rel.endsWith('.js');
  if (!inScope) return;

  const result = spawnSync('npx', ['eslint', '--fix', rel], { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(`ESLint found problems in ${rel} that --fix could not resolve:\n${result.stdout}${result.stderr}`);
    process.exit(2);
  }
  console.log(`eslint --fix ok: ${rel}`);
});
