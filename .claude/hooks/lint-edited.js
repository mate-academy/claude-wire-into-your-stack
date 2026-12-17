// PostToolUse hook: run `eslint --fix` on a .js file that Claude just edited.
// Exit 2 sends the remaining lint errors back to Claude so it fixes them.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const eslintBin = path.join(projectDir, 'node_modules', 'eslint', 'bin', 'eslint.js');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const file = input.tool_input && input.tool_input.file_path;

// Only lint JavaScript files inside the project, outside node_modules.
if (!file || !file.endsWith('.js')) process.exit(0);
const rel = path.relative(projectDir, path.resolve(file));
if (rel.startsWith('..') || path.isAbsolute(rel) || rel.split(path.sep).includes('node_modules')) process.exit(0);

if (!fs.existsSync(eslintBin)) {
  console.error('lint hook skipped: ESLint is not installed. Run `npm ci`.');
  process.exit(0);
}

const result = spawnSync(process.execPath, [eslintBin, '--fix', rel], { cwd: projectDir, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(`ESLint found problems in ${rel} that --fix could not repair. Fix them:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
