#!/usr/bin/env node
// PreToolUse guard for the Bash and PowerShell tools.
// Blocks git pushes that rewrite shared history (--force, -f, +refspec)
// or that push straight to main/master. Exit code 2 blocks the tool call
// and sends stderr back to Claude as the reason.

const PROTECTED_BRANCHES = ['main', 'master'];

/** Read all of stdin and return it as a string. */
function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data));
  });
}

/** Split a shell command into simple commands so each `git push` is checked on its own. */
function splitCommands(command) {
  return command.split(/&&|\|\||;|\||\r?\n/).map((part) => part.trim());
}

/** Return the reason a single command must be blocked, or null if it is allowed. */
function findViolation(segment) {
  if (!/\bgit\b.*\bpush\b/.test(segment)) return null;

  // Only look at what follows `push`, so flags like `git -C dir` are ignored.
  const args = segment.slice(segment.search(/\bpush\b/) + 'push'.length).trim().split(/\s+/);

  // --force-with-lease is the safe form and is allowed to feature branches.
  const forceFlag = args.find(
    (arg) => arg === '--force' || /^--force=/.test(arg) || /^-[a-zA-Z]*f[a-zA-Z]*$/.test(arg)
  );
  if (forceFlag) {
    return `force push (${forceFlag}) rewrites shared history. Use --force-with-lease on a feature branch instead.`;
  }
  if (args.some((arg) => /^\+[^\s]+/.test(arg))) {
    return 'a +refspec is a force push and rewrites shared history.';
  }

  // Match `main`, `HEAD:main`, `refs/heads/main` and so on.
  const target = args.find((arg) =>
    PROTECTED_BRANCHES.some((branch) => new RegExp(`(^|:|refs/heads/)${branch}$`).test(arg))
  );
  if (target) {
    return `pushing directly to ${target} is not allowed. Push a feature branch and open a pull request.`;
  }
  return null;
}

async function main() {
  const raw = await readStdin();
  let command;
  try {
    command = JSON.parse(raw).tool_input?.command ?? '';
  } catch (err) {
    // Fail open on bad input: a broken guard must not block all shell use.
    process.stderr.write(`guard-git-push: could not parse hook input (${err.message})\n`);
    process.exit(0);
  }

  for (const segment of splitCommands(command)) {
    const reason = findViolation(segment);
    if (reason) {
      process.stderr.write(`Blocked by project hook (.claude/hooks/guard-git-push.js): ${reason}\n`);
      process.exit(2);
    }
  }
  process.exit(0);
}

main();
