#!/usr/bin/env node
// PreToolUse hook (Edit|Write): block edits to .env files, allow .env.example.
// Reads the hook payload as JSON on stdin. Exit code 2 blocks the tool call
// and sends stderr back to Claude as the reason.

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => { input += chunk; });
process.stdin.on('end', () => {
  let filePath = '';
  try {
    const payload = JSON.parse(input || '{}');
    filePath = (payload.tool_input && payload.tool_input.file_path) || '';
  } catch {
    process.exit(0); // unreadable payload: don't block
  }

  // Split on both / and \ so Windows and macOS paths behave the same.
  const name = filePath.split(/[\\/]/).pop().toLowerCase();
  const isEnv = name === '.env' || name.startsWith('.env.');
  const allowed = name === '.env.example';

  if (isEnv && !allowed) {
    process.stderr.write(
      `Blocked: "${filePath}" is a .env file and may contain secrets. ` +
      'Edits to .env files are not allowed by the project hook. ' +
      'Change .env.example instead, or edit the file yourself.\n'
    );
    process.exit(2);
  }
  process.exit(0);
});
