// PostToolUse hook: after Claude edits a project .js file, run ESLint --fix on it.
// Remaining errors/warnings exit with code 2, which feeds the output back to Claude.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(input).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!file || !file.endsWith('.js')) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const rel = path.relative(root, file);
  // Same scope as `npm run lint`: server.js, routes/, db/, tests/
  if (!/^(server\.js|routes[\\/]|db[\\/]|tests[\\/])/.test(rel)) process.exit(0);

  try {
    execFileSync('npx', ['eslint', '--fix', '--max-warnings', '0', rel], {
      cwd: root,
      stdio: 'pipe',
    });
  } catch (err) {
    console.error(`ESLint failed for ${rel}:\n${err.stdout || ''}${err.stderr || ''}`);
    process.exit(2);
  }
});
