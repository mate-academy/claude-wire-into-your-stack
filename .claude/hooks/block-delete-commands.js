#!/usr/bin/env node
// PreToolUse hook: block Bash commands that delete files or directories.
// Receives the tool call as JSON on stdin. Exit code 2 blocks the call and
// sends the message on stderr back to Claude.

const DELETE_PATTERNS = [
  { name: 'rm', re: /\brm\b/ },
  { name: 'rmdir', re: /\brmdir\b/ },
  { name: 'unlink', re: /\bunlink\b/ },
  { name: 'shred', re: /\bshred\b/ },
  { name: 'git rm', re: /\bgit\s+rm\b/ },
  { name: 'git clean', re: /\bgit\s+clean\b/ },
  { name: 'find -delete', re: /\bfind\b[^|;&]*\s-delete\b/ },
];

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  let event;
  try {
    event = JSON.parse(input);
  } catch {
    // Not JSON: fail closed so an unexpected payload cannot bypass the check.
    process.stderr.write('block-delete-commands: could not parse hook input\n');
    process.exit(2);
  }

  if (event.tool_name !== 'Bash') {
    process.exit(0);
  }

  const command = (event.tool_input && event.tool_input.command) || '';
  const match = DELETE_PATTERNS.find((p) => p.re.test(command));

  if (match) {
    process.stderr.write(
      `Blocked: this Bash command deletes files or directories (${match.name}). ` +
        'Ask the user to run it themselves if it is needed.\n'
    );
    process.exit(2);
  }

  process.exit(0);
});
