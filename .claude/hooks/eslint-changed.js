// PostToolUse hook: lint the JavaScript file that Claude just edited.
// Exit code 2 sends the ESLint output back to Claude so it can fix the problems.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = input.tool_input?.file_path;
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

if (!file || !/\.(js|cjs|mjs)$/.test(file)) process.exit(0);

// Skip files outside the project.
const relative = path.relative(root, path.resolve(root, file));
if (relative.startsWith('..') || path.isAbsolute(relative)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('ESLint is not installed. Run `npm ci` in the project folder.');
  process.exit(2);
}

const result = spawnSync(process.execPath, [eslint, '--max-warnings=0', relative], {
  cwd: root,
  encoding: 'utf8',
});

if (result.status !== 0) {
  console.error(result.stdout + result.stderr);
  process.exit(2);
}
