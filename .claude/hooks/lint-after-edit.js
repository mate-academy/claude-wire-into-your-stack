// PostToolUse hook: lint a JS file right after Claude edits it.
// Reads the hook payload from stdin; exits 2 (feeding output back to Claude) on lint errors.
const { spawnSync } = require('node:child_process');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(input).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!file || !file.endsWith('.js') || file.includes('.claude')) process.exit(0);
  const res = spawnSync('npx', ['eslint', file], { encoding: 'utf8', shell: true });
  if (res.status !== 0) {
    process.stderr.write(res.stdout + res.stderr);
    process.exit(2);
  }
});
