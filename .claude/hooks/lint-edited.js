// PostToolUse hook: lint the JavaScript file Claude just edited.
// Exit code 2 sends the lint errors back to Claude so they get fixed.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const root = process.env.CLAUDE_PROJECT_DIR || path.resolve(__dirname, '..', '..');
const file = input.tool_input && input.tool_input.file_path;
if (!file) process.exit(0);

// Same scope as `npm run lint`.
const relative = path.relative(root, path.resolve(root, file)).split(path.sep).join('/');
if (!/^(server\.js|(routes|db|tests)\/.*\.js)$/.test(relative)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('Lint hook skipped: ESLint is not installed. Run `npm install`.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, relative], { cwd: root, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(`ESLint failed on ${relative}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
