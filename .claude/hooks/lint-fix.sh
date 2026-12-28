#!/bin/sh
# PostToolUse hook: run `eslint --fix` on the JS file Claude just edited.
# Reads the hook's JSON from stdin; never blocks (always exits 0).
file=$(jq -r '.tool_input.file_path // empty')
case "$file" in
  *.js) ;;
  *) exit 0 ;;
esac
cd "$CLAUDE_PROJECT_DIR" || exit 0
out=$(npx --no-install eslint --fix "$file" 2>&1) || echo "$out" >&2
exit 0
