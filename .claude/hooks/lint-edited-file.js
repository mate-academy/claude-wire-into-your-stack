// PostToolUse hook: after Claude edits or writes a .js file, run ESLint on
// that file. If ESLint finds errors, exit 2 so Claude sees the report and
// fixes it before moving on. Lint is a CI gate here, so it gets checked
// at the moment the file changes, not after the push.
const { spawnSync } = require("node:child_process");
const path = require("node:path");

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith(".js") || filePath.includes("node_modules")) {
    process.exit(0);
  }

  const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const result = spawnSync("npx", ["--no-install", "eslint", path.resolve(filePath)], {
    cwd: projectDir,
    encoding: "utf8",
    shell: true,
  });

  if (result.status === 1) {
    process.stderr.write(`ESLint found problems in ${filePath}. Fix them before continuing:\n${result.stdout}`);
    process.exit(2);
  }
  if (result.status !== 0) {
    process.stderr.write("Lint hook skipped: ESLint isn't installed. Run npm install.\n");
  }
  process.exit(0);
});
