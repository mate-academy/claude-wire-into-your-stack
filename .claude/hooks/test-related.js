#!/usr/bin/env node
// PostToolUse hook (matcher: Edit|Write): run the tests that cover the file
// that was just edited, so a regression shows up immediately.
//   routes/<name>.js      -> tests/<name>.test.js
//   tests/<name>.test.js  -> itself
//   db/*.js, server.js    -> the whole suite (every route depends on them)
// Failures go to stderr with exit code 2 so Claude sees them in the same turn.
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let file;
  try {
    file = JSON.parse(input).tool_input.file_path;
  } catch {
    return;
  }
  const root = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const rel = file ? path.relative(root, file) : '';
  if (!rel.endsWith('.js')) return;

  let args;
  let label;
  const route = rel.match(/^routes\/(.+)\.js$/);
  if (route) {
    const testFile = `tests/${route[1]}.test.js`;
    if (!fs.existsSync(path.join(root, testFile))) {
      console.log(`no test file for ${rel} (expected ${testFile}) - skipped`);
      return;
    }
    args = ['--test', testFile];
    label = testFile;
  } else if (/^tests\/.+\.test\.js$/.test(rel)) {
    args = ['--test', rel];
    label = rel;
  } else if (/^db\/.+\.js$/.test(rel) || rel === 'server.js') {
    args = ['--test'];
    label = 'the whole suite';
  } else {
    return;
  }

  const result = spawnSync('node', args, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) {
    process.stderr.write(`Tests failed after editing ${rel} (ran ${label}):\n${result.stdout}${result.stderr}`);
    process.exit(2);
  }
  console.log(`tests ok after editing ${rel} (ran ${label})`);
});
