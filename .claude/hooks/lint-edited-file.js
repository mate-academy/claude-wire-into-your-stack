// PostToolUse hook: lint the JavaScript file Claude has just edited.
// Exit code 2 sends the ESLint output back to Claude so it can fix it.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const filePath = input.tool_input?.file_path;
if (!filePath) process.exit(0);

// Same scope as `npm run lint`.
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const file = path.relative(root, filePath);
if (!/^(server\.js$|(routes|db|tests)\/.*\.js$)/.test(file)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('Lint hook skipped: ESLint is not installed, run `npm install`.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, '--max-warnings=0', file], {
  cwd: root,
  encoding: 'utf8',
});
if (result.status !== 0) {
  console.error(`ESLint found problems in ${file}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
