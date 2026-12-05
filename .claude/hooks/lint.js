// PostToolUse hook: lint the .js file Claude just edited.
// Exit code 2 sends stderr back to Claude so it can fix the problems.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = input.tool_input && input.tool_input.file_path;
const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();

if (!file || !file.endsWith('.js')) process.exit(0);

const relative = path.relative(root, file);
// Skip files outside the project.
if (relative.startsWith('..') || path.isAbsolute(relative)) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
const result = spawnSync(
  process.execPath,
  [eslint, '--max-warnings', '0', relative],
  { cwd: root, encoding: 'utf8' },
);

if (result.status !== 0) {
  process.stderr.write(`ESLint found problems in ${relative}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
