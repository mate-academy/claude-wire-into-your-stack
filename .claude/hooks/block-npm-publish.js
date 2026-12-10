#!/usr/bin/env node
// PreToolUse hook: blocks `npm publish` (also `npm.cmd publish`, `npm pub`,
// and `npm publish --dry-run`) issued through Claude's Bash/PowerShell tools.
//
// Contract: the hook payload arrives as JSON on stdin; the shell command is at
// tool_input.command. Exit 2 blocks the call (stderr is shown to Claude);
// exit 0 allows it.
//
// Fail-open: unreadable/malformed input or any internal error exits 0.
// This is a safety net against accidents, not a security boundary.
// Limitations: only the literal command string is inspected, so obfuscation
// (variables, `cmd /c`, Invoke-Expression, base64), `npm run <script>` that
// publishes internally, and commands run outside Claude are not caught.
// Quoted mentions such as `echo "npm publish"` are false positives (blocked).

'use strict';

// npm or npm.cmd (optionally with a path) at a command boundary, then optional
// flags, then the `publish` subcommand or its `pub` alias. Case-insensitive.
const NPM_PUBLISH =
  /(?:^|[\s;&|(`"'\\/])npm(?:\.cmd)?["']?\s+(?:-\S+\s+)*(?:publish|pub)(?![\w-])/i;

function allow() {
  process.exit(0);
}

let raw = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { raw += chunk; });
process.stdin.on('error', allow);
process.stdin.on('end', () => {
  try {
    const payload = JSON.parse(raw);
    const command = payload && payload.tool_input && payload.tool_input.command;
    if (typeof command !== 'string') allow();

    if (NPM_PUBLISH.test(command)) {
      process.stderr.write(
        'Blocked by project hook: "npm publish" (including npm.cmd, npm pub, ' +
        'and --dry-run) is disabled for Claude in this project to prevent ' +
        'accidental publishing. If you really intend to publish, run it ' +
        'yourself in your own terminal.\n'
      );
      process.exit(2);
    }
    allow();
  } catch (err) {
    allow(); // fail open
  }
});
