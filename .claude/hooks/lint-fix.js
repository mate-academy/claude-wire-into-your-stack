// PostToolUse hook: after Claude edits a JS file, run `eslint --fix` on it.
// Reads the hook payload (JSON) from stdin; prints remaining lint errors to
// stderr and exits 2 so Claude sees and fixes them.
const path = require('node:path');
const { spawnSync } = require('node:child_process');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(input).tool_input.file_path;
  } catch {
    return;
  }
  if (!file || !/\.js$/.test(file) || file.includes('node_modules')) return;
  const res = spawnSync(
    process.execPath,
    [path.join(__dirname, '..', '..', 'node_modules', 'eslint', 'bin', 'eslint.js'), '--fix', file],
    { encoding: 'utf8' },
  );
  if (res.status !== 0) {
    process.stderr.write(`eslint found problems in ${file}:\n${res.stdout}${res.stderr}`);
    process.exit(2);
  }
});
