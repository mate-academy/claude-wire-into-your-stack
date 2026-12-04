#!/usr/bin/env bash
# PostToolUse hook: lint a JavaScript file right after Claude edits it.
# Reads the hook JSON from stdin; if ESLint reports problems, prints them to
# stderr and exits 2 so Claude sees the output and fixes the file.

file=$(node -e '
  let d = "";
  process.stdin.on("data", (c) => (d += c)).on("end", () => {
    try { console.log(JSON.parse(d).tool_input.file_path || ""); } catch (e) { console.log(""); }
  });
')

case "$file" in
  *.js) ;;
  *) exit 0 ;;
esac

cd "${CLAUDE_PROJECT_DIR:-.}" || exit 0

# Skip quietly if dependencies are not installed (fresh clone before npm ci).
[ -x node_modules/.bin/eslint ] || exit 0

if ! out=$(node_modules/.bin/eslint "$file" 2>&1); then
  echo "ESLint failed for $file:" >&2
  echo "$out" >&2
  exit 2
fi
exit 0
