#!/usr/bin/env node
// PreToolUse guard for the Bash and PowerShell tools.
// Blocks git pushes that rewrite shared history (--force, -f, +refspec)
// or that update main/master on the remote. Exit code 2 blocks the tool
// call and sends stderr back to Claude as the reason.
//
// The push arguments are parsed the way git reads them: options (and the
// values of options that take one) are skipped, the first positional is
// the remote, and only the remaining refspecs are checked as targets.

const PROTECTED_BRANCHES = ['main', 'master'];

// git options before the subcommand that take the next word as their value.
const GIT_OPTS_WITH_VALUE = new Set(['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path']);

// `git push` options that take the next word as their value.
const PUSH_OPTS_WITH_VALUE = new Set(['-o', '--push-option', '--repo', '--receive-pack', '--exec']);

/** Read all of stdin and return it as a string. */
function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (data += chunk));
    process.stdin.on('end', () => resolve(data));
  });
}

/** Split a shell command into simple commands on &&, ||, ;, | and newlines. */
function splitCommands(command) {
  return command.split(/&&|\|\||;|\||\r?\n/).map((part) => part.trim()).filter(Boolean);
}

/** Split one simple command into words, honouring single and double quotes. */
function tokenize(segment) {
  const words = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = pattern.exec(segment)) !== null) {
    words.push(match[1] ?? match[2] ?? match[3]);
  }
  return words;
}

/** True if a word is the git executable (git, /usr/bin/git, git.exe). */
function isGit(word) {
  return /(^|[\\/])git(\.exe)?$/i.test(word);
}

/**
 * Return the arguments after `push` when the segment runs `git push`, else null.
 * Text that merely mentions git push (inside echo, printf, a string) is ignored,
 * because the segment must start with git itself.
 */
function pushArgs(words) {
  let i = 0;
  // Skip leading VAR=value environment assignments.
  while (i < words.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(words[i])) i++;
  if (!isGit(words[i] ?? '')) return null;
  i++;

  // Skip git's global options until the subcommand.
  while (i < words.length && words[i].startsWith('-')) {
    i += GIT_OPTS_WITH_VALUE.has(words[i]) ? 2 : 1;
  }
  return words[i] === 'push' ? words.slice(i + 1) : null;
}

/** Split push arguments into option words and positional words (remote first). */
function splitPushArgs(args) {
  const options = [];
  const positionals = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--') {
      // Everything after -- is positional.
      positionals.push(...args.slice(i + 1));
      break;
    }
    if (arg.startsWith('-') && arg !== '-') {
      options.push(arg);
      // Skip the separate value, so `-o main` doesn't look like a refspec.
      if (PUSH_OPTS_WITH_VALUE.has(arg)) i++;
      continue;
    }
    positionals.push(arg);
  }
  return { options, positionals };
}

/** True if an option word is a plain force push (not --force-with-lease). */
function isForceOption(option) {
  if (option === '--force' || option.startsWith('--force=')) return true;
  // Bundled short flags such as -f or -uf.
  return /^-[a-zA-Z]*f[a-zA-Z]*$/.test(option);
}

/**
 * Return the remote branch a refspec updates. That is the part after ':',
 * or the source when the destination is omitted (`main` or `main:`).
 */
function refspecTarget(refspec) {
  const ref = refspec.replace(/^\+/, '');
  const colon = ref.lastIndexOf(':');
  const src = colon === -1 ? ref : ref.slice(0, colon);
  const dst = colon === -1 ? '' : ref.slice(colon + 1);
  return (dst || src).replace(/^refs\/heads\//, '');
}

/** Return the reason a single command must be blocked, or null if it is allowed. */
function findViolation(segment) {
  const args = pushArgs(tokenize(segment));
  if (args === null) return null;

  const { options, positionals } = splitPushArgs(args);
  const forceOption = options.find(isForceOption);
  if (forceOption) {
    return `force push (${forceOption}) rewrites shared history. Use --force-with-lease on a feature branch instead.`;
  }

  // The first positional is the remote; only the rest are refspecs.
  const refspecs = positionals.slice(1);
  const forced = refspecs.find((ref) => ref.startsWith('+'));
  if (forced) {
    return `the refspec ${forced} is a force push and rewrites shared history.`;
  }
  const protectedRef = refspecs.find((ref) => PROTECTED_BRANCHES.includes(refspecTarget(ref)));
  if (protectedRef) {
    const target = refspecTarget(protectedRef);
    // Show the refspec too when it differs, e.g. "main (HEAD:main)".
    const shown = protectedRef === target ? target : `${target} (${protectedRef})`;
    return `pushing directly to ${shown} is not allowed. Push a feature branch and open a pull request.`;
  }
  return null;
}

/** Return the first violation in a full tool command, or null if it is allowed. */
function checkCommand(command) {
  for (const segment of splitCommands(command)) {
    const reason = findViolation(segment);
    if (reason) return reason;
  }
  return null;
}

/** Hook entry point: read the tool call from stdin and exit 2 to block it. */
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

  const reason = checkCommand(command);
  if (reason) {
    process.stderr.write(`Blocked by project hook (.claude/hooks/guard-git-push.js): ${reason}\n`);
    process.exit(2);
  }
  process.exit(0);
}

main();
