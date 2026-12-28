// PostToolUse hook: lint the JavaScript file Claude just edited.
// Exit code 2 sends stderr back to Claude, so it fixes the problem right away.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = path.resolve(root, input.tool_input?.file_path ?? '');
const relative = path.relative(root, file);

// The same paths as `npm run lint`.
const isLinted = /^(server\.js$|(routes|db|tests)[\\/].*\.js$)/.test(relative);

if (!isLinted || !fs.existsSync(file)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('Lint hook: ESLint is not installed. Run `npm ci` first.');
  process.exit(2);
}

const result = spawnSync(process.execPath, [eslint, file], {
  cwd: root,
  encoding: 'utf8',
});

if (result.status !== 0) {
  console.error(`Lint hook: fix these problems in ${relative}:`);
  console.error(result.stdout || result.stderr || String(result.error));
  process.exit(2);
}
