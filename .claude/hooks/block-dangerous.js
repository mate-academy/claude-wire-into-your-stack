// PreToolUse hook: blocks risky shell commands before they run.
let input = '';

process.stdin.on('data', (chunk) => {
  input += chunk;
});

process.stdin.on('end', () => {
  const data = JSON.parse(input);
  const command = data.tool_input?.command || '';

  const dangerous = [
    /rm\s+-rf/,
    /git\s+push\s+.*(--force|-f\b)/,
    /git\s+reset\s+--hard/,
  ];

  if (dangerous.some((pattern) => pattern.test(command))) {
    console.error(`Blocked by project hook: "${command}" is not allowed in this repo.`);
    process.exit(2);
  }

  process.exit(0);
});