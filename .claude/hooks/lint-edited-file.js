// PostToolUse hook: after Claude edits or writes a .js file, run ESLint --fix
// on just that file. If problems remain, exit 2 so the lint output is sent
// back to Claude to fix. Anything else (non-JS files, node_modules, ESLint
// not installed yet) is skipped quietly with exit 0.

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

  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const filePath = input.tool_input && input.tool_input.file_path;
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const absolute = path.resolve(projectDir, filePath);
  const relative = path.relative(projectDir, absolute);
  if (relative.startsWith('..') || relative.split(path.sep).includes('node_modules')) {
    process.exit(0);
  }

  const eslint = path.join(projectDir, 'node_modules', '.bin', 'eslint');
  if (!fs.existsSync(eslint)) process.exit(0); // run `npm install` to enable

  const result = spawnSync(eslint, ['--fix', relative], { cwd: projectDir, encoding: 'utf8' });
  if (result.status === 0) process.exit(0);

  process.stderr.write(
    `ESLint found problems in ${relative} that --fix could not resolve:\n${result.stdout}${result.stderr}`,
  );
  process.exit(2);
});
