// PostToolUse hook: lints the JavaScript file Claude just edited.
// Exit 0: nothing to report. Exit 2: lint errors, sent back to Claude to fix.
// Exit 1: the hook itself could not run; the user sees it, and work continues.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');

function fail(message) {
  console.error(`lint-edited-file: ${message}`);
  process.exit(1);
}

let filePath;
try {
  filePath = JSON.parse(fs.readFileSync(0, 'utf8')).tool_input.file_path;
} catch (error) {
  fail(`could not read the hook input (${error.message})`);
}

if (!filePath || path.extname(filePath) !== '.js') process.exit(0);

const file = path.resolve(root, filePath);
const relative = path.relative(root, file);
const outsideProject = relative.startsWith('..') || path.isAbsolute(relative);
if (outsideProject || !fs.existsSync(file)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) fail('ESLint is not installed. Run `npm install`.');

const result = spawnSync(
  process.execPath,
  [eslint, '--no-warn-ignored', '--', relative],
  { cwd: root, encoding: 'utf8' },
);

if (result.status === 0) process.exit(0);
if (result.status === 1) {
  console.error(`ESLint found problems in ${relative}. Fix them:\n${result.stdout}`);
  process.exit(2);
}
fail(`ESLint could not run.\n${result.stderr || result.error}`);
