// PostToolUse hook: lint the file Claude just edited.
// Exit 2 sends the ESLint output back to Claude so it fixes the errors.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const root = fs.realpathSync(path.resolve(__dirname, '../..'));
const file = fs.realpathSync(input.tool_input.file_path);
const relative = path.relative(root, file);

// Same scope as `npm run lint`.
if (!/^(server\.js|(routes|db|tests)[\\/].*\.js)$/.test(relative)) process.exit(0);

const eslint = path.join(root, 'node_modules/eslint/bin/eslint.js');
if (!fs.existsSync(eslint)) {
  console.error('Lint hook skipped: run `npm install` first.');
  process.exit(1);
}

const result = spawnSync(process.execPath, [eslint, relative], { cwd: root, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(`ESLint failed on ${relative}. Fix these errors:\n${result.stdout}${result.stderr}`);
  process.exit(2);
}
