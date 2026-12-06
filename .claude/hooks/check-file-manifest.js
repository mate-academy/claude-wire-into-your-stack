#!/usr/bin/env node
// Compares the project's file names against .claude/file-manifest.txt.
//
// Hook mode (default, used by a PostToolUse hook): reads the tool call JSON on
// stdin. If files were added or are missing compared with the manifest, it
// lists them on stderr and exits 2 so Claude sees the difference.
//
// Update mode: `node .claude/hooks/check-file-manifest.js --update`
// rewrites the manifest from the current files. Run it after adding or
// removing files on purpose.
//
// Files are compared by path only; contents are not checked.

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const manifestPath = path.join(projectDir, '.claude', 'file-manifest.txt');

function currentFiles() {
  // Tracked and untracked files that git does not ignore.
  const out = execFileSync('git', ['ls-files', '-co', '--exclude-standard'], {
    cwd: projectDir,
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .filter((f) => f && f !== '.claude/file-manifest.txt')
    .filter((f) => fs.existsSync(path.join(projectDir, f)))
    .sort();
}

function readManifest() {
  return fs
    .readFileSync(manifestPath, 'utf8')
    .split('\n')
    .filter(Boolean)
    .sort();
}

if (process.argv.includes('--update')) {
  fs.writeFileSync(manifestPath, currentFiles().join('\n') + '\n');
  console.log(`Wrote ${manifestPath}`);
  process.exit(0);
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  if (!fs.existsSync(manifestPath)) {
    process.stderr.write(
      'file-manifest: no manifest found. Run `node .claude/hooks/check-file-manifest.js --update` to create it.\n'
    );
    process.exit(0);
  }

  const expected = new Set(readManifest());
  const actual = new Set(currentFiles());

  const added = [...actual].filter((f) => !expected.has(f));
  const missing = [...expected].filter((f) => !actual.has(f));

  if (added.length === 0 && missing.length === 0) {
    process.exit(0);
  }

  const lines = ['File list differs from .claude/file-manifest.txt:'];
  if (added.length) {
    lines.push('Added (not in manifest):', ...added.map((f) => `  + ${f}`));
  }
  if (missing.length) {
    lines.push('Missing (in manifest, not found):', ...missing.map((f) => `  - ${f}`));
  }
  lines.push(
    'If this change is intended, tell the user. Otherwise restore the missing files or remove the added ones.'
  );
  process.stderr.write(lines.join('\n') + '\n');
  process.exit(2);
});
