// PostToolUse hook: lint a JavaScript file right after Claude edits it.
// Claude Code passes the tool call as JSON on stdin. If ESLint reports
// problems, the output goes to stderr and exit code 2 sends it back to Claude
// so it can fix them in the same turn.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const eslintBin = path.join(projectDir, 'node_modules', 'eslint', 'bin', 'eslint.js');
  if (!fs.existsSync(eslintBin)) process.exit(0); // ESLint not installed: nothing to check
  const result = spawnSync(process.execPath, [eslintBin, path.resolve(filePath)], {
    cwd: projectDir,
    encoding: 'utf8',
  });

  if (result.status !== 0) {
    process.stderr.write(`ESLint found problems in ${filePath}. Fix them before continuing:\n`);
    process.stderr.write(result.stdout + result.stderr);
    process.exit(2);
  }
  process.exit(0);
});
