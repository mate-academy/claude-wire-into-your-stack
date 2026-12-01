#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a JavaScript file that `npm run lint`
// covers, run `eslint --fix` on it. Fixable problems are fixed in place. Any errors that
// remain are reported to Claude (exit code 2). This runs after the edit, so it reports
// errors but cannot block the edit or make sure they are fixed.
//
// Exit codes: 0 = nothing to do or the file is clean; 1 = the hook itself could not run
// (shown to the user, does not block); 2 = lint errors remain (stderr goes to Claude).

const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

// Same targets as the "lint" script in package.json.
const LINTED_FILES = ['server.js'];
const LINTED_DIRS = ['routes', 'db', 'tests'];
const JS_EXTENSIONS = new Set(['.js', '.cjs', '.mjs']);

function readStdin() {
  try {
    return fs.readFileSync(0, 'utf8');
  } catch {
    return '';
  }
}

function isLinted(relativePath) {
  const parts = relativePath.split(path.sep);
  if (parts[0] === '..' || path.isAbsolute(relativePath)) return false;
  if (!JS_EXTENSIONS.has(path.extname(relativePath))) return false;
  return LINTED_FILES.includes(relativePath) || LINTED_DIRS.includes(parts[0]);
}

function main() {
  let input;
  try {
    input = JSON.parse(readStdin());
  } catch {
    return 0; // No usable hook payload; never block on that.
  }

  const filePath = input?.tool_input?.file_path;
  if (typeof filePath !== 'string' || filePath === '') return 0;

  const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  const absolutePath = path.resolve(projectDir, filePath);
  const relativePath = path.relative(projectDir, absolutePath);
  if (!isLinted(relativePath) || !fs.existsSync(absolutePath)) return 0;

  // Run the project's own ESLint through Node directly, so it works the same on
  // Windows, macOS and Linux without a shell or npx.
  const eslintBin = path.join(projectDir, 'node_modules', 'eslint', 'bin', 'eslint.js');
  if (!fs.existsSync(eslintBin)) {
    process.stderr.write('lint-fix hook: ESLint not found. Run `npm install`.\n');
    return 1;
  }

  const result = spawnSync(process.execPath, [eslintBin, '--fix', relativePath], {
    cwd: projectDir,
    encoding: 'utf8',
  });

  if (result.error) {
    process.stderr.write(`lint-fix hook: could not run ESLint: ${result.error.message}\n`);
    return 1;
  }

  // ESLint exits 0 when no errors remain (warnings allowed), 1 when errors remain,
  // and 2 when it crashed or the config is broken.
  if (result.status === 0) return 0;

  const output = `${result.stdout || ''}${result.stderr || ''}`.trim();
  if (result.status === 1) {
    process.stderr.write(
      `ESLint found errors in ${relativePath} that --fix could not fix. ` +
        `Please fix them:\n${output}\n`,
    );
    return 2;
  }

  process.stderr.write(`lint-fix hook: ESLint failed (exit ${result.status}):\n${output}\n`);
  return 1;
}

process.exit(main());
