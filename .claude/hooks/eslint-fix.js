#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a .js file, run ESLint --fix on it
// Problems ESLint can't fix go to stderr with exit code 2, so Claude sees them and fixes them

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

let raw = '';
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }

  const filePath = input.tool_input && input.tool_input.file_path;
  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const rel = path.relative(projectDir, path.resolve(projectDir, filePath));
  if (rel.startsWith('..') || rel.split(path.sep).includes('node_modules')) process.exit(0);

  // Skip quietly on a fresh clone before `npm install`
  const eslint = path.join(projectDir, 'node_modules', '.bin', 'eslint');
  if (!fs.existsSync(eslint)) process.exit(0);

  const result = spawnSync(eslint, ['--fix', '--max-warnings', '0', rel], {
    cwd: projectDir,
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    process.stderr.write(`ESLint found problems in ${rel} that --fix couldn't resolve:\n`);
    process.stderr.write(result.stdout || result.stderr || '');
    process.exit(2);
  }
  process.exit(0);
});
