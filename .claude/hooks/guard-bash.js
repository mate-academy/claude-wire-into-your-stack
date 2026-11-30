#!/usr/bin/env node
// PreToolUse hook (matcher: Bash): inspect the command Claude is about to run
// and block it (exit code 2) if it looks dangerous. The reason goes to stderr,
// so Claude sees why and can choose a safer approach.
//
// This complements the permissions.deny rules, which only match the start of a
// command. These patterns match anywhere, including inside `a && b`, `a; b`,
// pipes and subshells. It is a safety net, not a sandbox: a determined
// obfuscation can still slip past a regex.
const RULES = [
  [/\brm\s+(-[a-z]*[rf][a-z]*|--recursive|--force)\b/i, 'recursive or forced rm'],
  [/\b(rmdir|unlink|shred|trash)\b/, 'file deletion'],
  [/\bfind\b[^|;&]*\s-delete\b/, 'find -delete'],
  [/\bgit\s+push\b/, 'git push'],
  [/\bgit\s+merge\b|\bgh\s+pr\s+merge\b/, 'merging'],
  [/\bgit\s+reset\s+--hard\b/, 'git reset --hard (discards uncommitted work)'],
  [/\bgit\s+clean\b[^|;&]*-[a-z]*[fd]/, 'git clean (deletes untracked files)'],
  [/\bgit\s+checkout\s+(--\s+)?\.(\s|$)|\bgit\s+restore\s+(--\S+\s+)*\.(\s|$)/, 'discarding all working-tree changes'],
  [/\bgit\s+branch\s+(-[dD]\b|--delete\b)/, 'deleting a branch'],
  [/\bgit\s+(rebase|filter-branch|update-ref\s+-d)\b/, 'rewriting history'],
  [/\b(curl|wget)\b[^|;&]*\|\s*(sudo\s+)?(ba|z|da)?sh\b/, 'piping a download into a shell'],
  [/\bsudo\b/, 'sudo'],
  [/\bchmod\s+(-\S+\s+)*0?777\b|\bchown\s+-R\b/, 'broad permission change'],
  [/\b(mkfs\S*|dd\s+[^|;&]*of=\/dev\/)/, 'disk-level write'],
  [/>\s*\/dev\/(sd|disk|nvme)/, 'writing to a block device'],
  [/:\(\)\s*\{\s*:\|:&\s*\}/, 'fork bomb'],
  [/\bnpm\s+publish\b/, 'npm publish'],
  [/\b(drop|truncate)\s+(table|database)\b/i, 'destructive SQL'],
];

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  let command;
  try {
    command = JSON.parse(input).tool_input.command;
  } catch {
    return;
  }
  if (typeof command !== 'string') return;

  const hit = RULES.find(([pattern]) => pattern.test(command));
  if (hit) {
    process.stderr.write(
      `Blocked by the guard-bash hook: ${hit[1]}.\nCommand: ${command}\n` +
        'Use a safer alternative, or ask the user to run it themselves with the ! prefix.\n'
    );
    process.exit(2);
  }
});
