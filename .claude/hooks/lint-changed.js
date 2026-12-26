// PostToolUse hook: lints the file Claude just edited, with the same rules as
// `npm run lint`. Exit code 2 sends the errors back to Claude so it fixes them.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');

// The same places `npm run lint` covers.
const LINTED = /^(server\.js|(routes|db|tests)\/.+\.js)$/;

const { tool_input: input = {} } = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = path.relative(root, path.resolve(root, input.file_path || '')).split(path.sep).join('/');

if (!LINTED.test(file)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error(`${file} was not linted: ESLint is not installed. Run "npm ci", then "npm run lint".`);
  process.exit(2);
}

const result = spawnSync(process.execPath, [eslint, file], { cwd: root, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(`ESLint found errors in ${file}. Fix them before you continue.\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
