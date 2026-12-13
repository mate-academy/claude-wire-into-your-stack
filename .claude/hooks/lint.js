// PostToolUse hook: lint the .js file Claude just wrote. Exit code 2 sends the
// ESLint errors back to Claude so it fixes them.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
let input = '';

process.stdin.on('data', (chunk) => {
  input += chunk;
});

process.stdin.on('end', () => {
  const file = JSON.parse(input).tool_input?.file_path;
  if (!file || !file.endsWith('.js')) return;
  if (path.relative(root, file).startsWith('..')) return;

  const eslint = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
  const result = spawnSync(process.execPath, [eslint, '--max-warnings=0', file], {
    cwd: root,
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    process.stderr.write(result.stdout + result.stderr);
    process.exitCode = 2;
  }
});
