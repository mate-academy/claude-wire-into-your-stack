// PostToolUse hook: lint each JavaScript file right after Claude edits it.
// Exit code 2 sends the lint errors back to Claude so it can fix them.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = input.tool_input && input.tool_input.file_path;

if (!file || !file.endsWith('.js')) process.exit(0);

const relative = path.relative(root, path.resolve(root, file));
if (relative.startsWith('..') || relative.startsWith('.claude')) process.exit(0);

const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
if (!fs.existsSync(eslint)) {
  process.stderr.write('Lint hook skipped: run "npm install" first.\n');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, '--max-warnings=0', relative], {
  cwd: root,
  encoding: 'utf8',
});

if (result.status !== 0) {
  process.stderr.write(`ESLint failed for ${relative}:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
