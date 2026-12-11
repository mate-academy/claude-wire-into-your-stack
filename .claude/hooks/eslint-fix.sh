#!/usr/bin/env bash
# PostToolUse hook (Write|Edit): run `eslint --fix` on the JS file Claude just edited.
#
# Exit codes (Claude Code hook semantics):
#   0  nothing to do, or ESLint fixed/accepted the file — silent
#   1  ESLint is not installed — non-blocking error, shown to the user
#   2  ESLint failed or left unfixable problems — its output is fed back to Claude
# The edit has already happened in PostToolUse, so no exit code can undo it.

f=$(jq -r '.tool_input.file_path // .tool_response.filePath // empty')
root="$CLAUDE_PROJECT_DIR"

case "$f" in
  "$root"/node_modules/*) exit 0 ;;
  "$root"/*.js | "$root"/*.cjs | "$root"/*.mjs) ;;
  *) exit 0 ;;
esac

cd "$root" || exit 1

if [ ! -x node_modules/.bin/eslint ]; then
  echo "eslint-fix hook: ESLint not installed (run npm install); $f was not formatted." >&2
  exit 1
fi

if ! out=$(npx --no-install eslint --fix "$f" 2>&1); then
  printf 'eslint --fix could not clean %s:\n%s\n' "$f" "$out" >&2
  exit 2
fi
exit 0
