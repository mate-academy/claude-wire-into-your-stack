// PostToolUse hook: after Edit/Write on a JS file, run ESLint --fix on it.
// Receives the tool call as JSON on stdin. Exits 0 when there is nothing to do.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith('.js')) {
    process.exit(0);
  }

  const root = path.resolve(__dirname, '..', '..');
  try {
    execFileSync(
      process.execPath,
      [path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js'), '--fix', filePath],
      { cwd: root, stdio: 'inherit' },
    );
  } catch (err) {
    // ESLint exits non-zero when unfixable problems remain. Report them but do not block.
    console.error(`eslint reported problems in ${filePath}`);
    process.exit(0);
  }
});
