// PreToolUse hook: blocks Edit/Write on files inside the project's tests/ folder.
// Reads the hook JSON from stdin; exit 2 (message on stderr) blocks the tool call.
const path = require('node:path');

const MESSAGE = "Tests are the spec here: don't edit files in tests/.";
const BACKSLASH = String.fromCharCode(92);

// Normalise separators so both / and \ work, regardless of platform.
const toPosix = (p) => p.split(BACKSLASH).join('/');

function isInTestsFolder(filePath) {
  const root = toPosix(process.env.CLAUDE_PROJECT_DIR || process.cwd()).replace(/\/+$/, '');
  let file = toPosix(filePath);

  // Make the path relative to the project root when it is absolute.
  if (file.toLowerCase().startsWith(root.toLowerCase() + '/')) {
    file = file.slice(root.length + 1);
  }

  const rel = path.posix.normalize(file);
  return rel === 'tests' || rel.startsWith('tests/');
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input?.file_path;
  } catch {
    process.exit(0); // not valid hook JSON: don't block
  }

  if (typeof filePath === 'string' && isInTestsFolder(filePath)) {
    console.error(MESSAGE);
    process.exit(2);
  }
  process.exit(0);
});
