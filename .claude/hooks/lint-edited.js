// PostToolUse hook: lint (and auto-fix) the JavaScript file Claude just edited.
// Exit 2 sends stderr back to Claude so it fixes the problem before moving on.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', '..');
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const filePath = input.tool_input && input.tool_input.file_path;
if (!filePath) process.exit(0);

// Same scope as `npm run lint`, so the hook and CI hold one standard.
const relative = path.relative(root, path.resolve(root, filePath)).split(path.sep).join('/');
if (!/^(server\.js|(routes|db|tests)\/.+\.js)$/.test(relative)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('Lint hook skipped: ESLint is not installed. Run `npm ci`.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, '--fix', relative], {
  cwd: root,
  encoding: 'utf8',
});
if (result.status !== 0) {
  console.error(`ESLint failed on ${relative}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
