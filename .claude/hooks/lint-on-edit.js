#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a .js file in this project,
// run ESLint with --fix on that file. If problems remain, exit 2 so the
// message is fed back to Claude and it fixes them before moving on.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

let raw = '';
process.stdin.on('data', (chunk) => (raw += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0); // nothing we can act on
  }

  const filePath = input?.tool_input?.file_path;
  if (!filePath || !/\.(c|m)?js$/.test(filePath)) process.exit(0);

  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const rel = path.relative(projectDir, filePath);
  // Only lint files inside the project, and skip dependencies.
  if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).includes('node_modules')) {
    process.exit(0);
  }

  const eslint = path.join(projectDir, 'node_modules', 'eslint', 'bin', 'eslint.js');
  const result = spawnSync(process.execPath, [eslint, '--fix', '--no-warn-ignored', rel], {
    cwd: projectDir,
    encoding: 'utf8',
  });

  if (result.error) {
    console.error(`lint-on-edit: could not run ESLint (${result.error.message}). Run npm install.`);
    process.exit(0); // don't block work if the tooling is missing
  }

  if (result.status !== 0) {
    console.error(`ESLint found problems in ${rel} after --fix:\n${result.stdout}${result.stderr}`);
    process.exit(2); // feed the errors back to Claude
  }

  console.log(`lint-on-edit: ESLint --fix clean on ${rel}`);
  process.exit(0);
});
