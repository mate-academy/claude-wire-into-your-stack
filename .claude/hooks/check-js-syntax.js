const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const JS_EXTENSIONS = new Set(['.js', '.cjs', '.mjs']);

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(2);
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  raw += chunk;
});
process.stdin.on('end', () => {
  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (error) {
    fail(`check-js-syntax: could not parse hook payload as JSON: ${error.message}`);
  }

  const filePath = payload?.tool_input?.file_path;
  if (typeof filePath !== 'string' || filePath === '') {
    process.exit(0);
  }

  const resolved = path.resolve(filePath);
  if (!JS_EXTENSIONS.has(path.extname(resolved).toLowerCase())) {
    process.exit(0);
  }
  if (!fs.existsSync(resolved)) {
    process.exit(0);
  }

  const result = spawnSync(process.execPath, ['--check', resolved], {
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    const details = (result.stderr || result.stdout || '').trim();
    fail(`Syntax check failed for ${resolved}. Fix the error before continuing:\n${details}`);
  }
  process.exit(0);
});
