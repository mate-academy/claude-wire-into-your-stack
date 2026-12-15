// PostToolUse hook: after Claude edits or writes a .js file, lint that file
// with the project's ESLint and send any errors back to Claude to fix.
// Exit 0 = nothing to report; exit 2 = stderr is shown to Claude.
const path = require('path');

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();

let raw = '';
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', async () => {
  let filePath;
  try {
    filePath = JSON.parse(raw).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith('.js')) process.exit(0);

  const relative = path.relative(projectDir, filePath);
  if (relative.startsWith('..') || relative.split(path.sep).includes('node_modules')) {
    process.exit(0);
  }

  let ESLint;
  try {
    ({ ESLint } = require(path.join(projectDir, 'node_modules', 'eslint')));
  } catch {
    // Dependencies not installed yet: nothing to lint with, so don't block.
    process.exit(0);
  }

  const eslint = new ESLint({ cwd: projectDir });
  const results = await eslint.lintFiles([filePath]);
  const errorCount = results.reduce((sum, r) => sum + r.errorCount, 0);
  if (errorCount === 0) process.exit(0);

  const formatter = await eslint.loadFormatter('stylish');
  process.stderr.write(
    `ESLint found ${errorCount} error(s) in ${relative}. CI runs lint, so fix them now:\n` +
      (await formatter.format(results)),
  );
  process.exit(2);
});
