#!/usr/bin/env node
// PostToolUse hook: after Claude edits or writes a JS file in this project,
// run ESLint on that file. If ESLint reports errors, exit with code 2 so the
// errors are sent back to Claude and it fixes them before moving on.

const { spawnSync } = require("child_process");
const path = require("path");

let input = "";
process.stdin.on("data", (chunk) => (input += chunk));
process.stdin.on("end", () => {
  let filePath;
  try {
    filePath = JSON.parse(input).tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (!filePath || !filePath.endsWith(".js")) process.exit(0);

  const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const relative = path.relative(projectDir, path.resolve(projectDir, filePath));
  const linted = ["server.js", "routes" + path.sep, "db" + path.sep, "tests" + path.sep];
  if (relative.startsWith("..") || !linted.some((p) => relative === p || relative.startsWith(p))) {
    process.exit(0);
  }

  const result = spawnSync("npx", ["--no-install", "eslint", relative], {
    cwd: projectDir,
    encoding: "utf8",
  });
  if (result.status === 0) process.exit(0);

  process.stderr.write(`ESLint found problems in ${relative}. Fix them before continuing:\n${result.stdout}${result.stderr}`);
  process.exit(2);
});
