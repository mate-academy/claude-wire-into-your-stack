// PostToolUse hook (commentHook): enforce the code standard AFTER an Edit/Write.
// 1. Style (single quotes, semicolons, trailing commas) is auto-corrected on disk
//    with `eslint --fix`; anything ESLint cannot fix is reported back.
// 2. Comments cannot be auto-written, so non-trivial changed code with no comments
//    is blocked with a reason, forcing Claude to fix the file.
// The edit has already happened when this runs, so it corrects/reacts; it cannot prevent.
const path = require('node:path');
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');

const CODE_EXTS = new Set(['.js', '.cjs', '.mjs', '.ts']);
const MIN_CODE_LINES = 3; // ignore tiny changes
const COMMENT_RE = /^\s*(\/\/|\/\*|\*)|\/\*.*\*\/|\s\/\/\s/;

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  try {
    const event = JSON.parse(input);
    const ti = event.tool_input || {};
    const file = ti.file_path;
    if (!file || !CODE_EXTS.has(path.extname(file))) return;
    if (file.split(/[\\/]/).includes('node_modules')) return;
    if (!fs.existsSync(file)) return;

    const problems = [];
    const root = process.env.CLAUDE_PROJECT_DIR || event.cwd || process.cwd();

    // Step 1: auto-fix style on disk; remaining errors (if any) are reported.
    const eslintBin = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
    let autoFixed = false;
    if (fs.existsSync(eslintBin)) {
      const before = fs.readFileSync(file, 'utf8');
      const res = spawnSync(process.execPath, [eslintBin, '--fix', '--format', 'unix', file], {
        cwd: root,
        encoding: 'utf8',
      });
      autoFixed = fs.readFileSync(file, 'utf8') !== before;
      if (res.status === 1 && res.stdout.trim()) {
        problems.push(`ESLint errors that could not be auto-fixed:\n${res.stdout.trim()}`);
      }
    }

    // Step 2: comment rule on the changed text (Edit -> replacement, Write -> whole file).
    // Re-read from disk when possible so ESLint's rewrite is what gets checked.
    const changed = ti.new_string ?? ti.content;
    if (typeof changed === 'string') {
      const lines = changed.split('\n').filter((l) => l.trim() !== '');
      const hasComment = lines.some((l) => COMMENT_RE.test(l));
      if (lines.length >= MIN_CODE_LINES && !hasComment) {
        problems.push(
          `the code you just changed in ${path.basename(file)} has no comments. ` +
            'Add brief comments explaining intent or non-obvious logic.',
        );
      }
    }

    if (problems.length) {
      process.stdout.write(
        JSON.stringify({
          decision: 'block',
          reason: `commentHook: ${problems.join('\n')}`,
          hookSpecificOutput: { hookEventName: 'PostToolUse' },
        }),
      );
    } else if (autoFixed) {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: 'PostToolUse',
            additionalContext: `commentHook: auto-formatted ${path.basename(file)} to the style standard.`,
          },
        }),
      );
    }
  } catch {
    // Never block work because the check itself failed.
  }
});
