// PostToolUse hook: lint the JavaScript file Claude just edited.
// Exit code 2 sends stderr back to Claude so it can fix the errors.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..', '..');

let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  const filePath = JSON.parse(input).tool_input?.file_path;
  if (!filePath || !filePath.endsWith('.js')) return;

  // Only lint what `npm run lint` covers.
  const relative = path.relative(root, path.resolve(filePath)).replace(/\\/g, '/');
  if (!/^(server\.js$|(routes|db|tests)\/)/.test(relative)) return;

  const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
  if (!fs.existsSync(eslint)) {
    // Exit code 1 shows the message without asking Claude to fix anything.
    process.stderr.write('Lint skipped: ESLint is not installed. Run `npm ci`.\n');
    process.exitCode = 1;
    return;
  }
  const result = spawnSync(process.execPath, [eslint, relative], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    process.stderr.write(`${result.stdout || ''}${result.stderr || ''}`);
    process.exitCode = 2;
  }
});
