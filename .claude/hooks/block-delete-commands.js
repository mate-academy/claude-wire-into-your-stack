#!/usr/bin/env node
// PreToolUse hook: block Bash commands that delete files or directories.
// Receives the tool call as JSON on stdin. Exit code 2 blocks the call and
// sends the message on stderr back to Claude.
//
// The command is split into simple commands (on ; & | newlines, parentheses
// and backticks, outside quotes). Only the command being invoked is checked,
// so `grep rm notes.txt` or `echo rm` are allowed, while `rm x`, `sudo rm x`,
// `xargs rm`, `git -C dir rm x` and `bash -c "rm x"` are blocked.

const DELETE_COMMANDS = new Set(['rm', 'rmdir', 'unlink', 'shred']);

// Commands that run another command given as their arguments.
const WRAPPERS = new Set([
  'sudo', 'doas', 'command', 'builtin', 'exec', 'env', 'time', 'nohup',
  'nice', 'ionice', 'xargs', 'timeout', 'stdbuf', 'setsid',
]);

const SHELLS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh']);

// git global options that take a separate value argument.
const GIT_OPTS_WITH_VALUE = new Set([
  '-C', '-c', '--git-dir', '--work-tree', '--namespace', '--exec-path',
  '--config-env', '--super-prefix',
]);

// Split a command line into simple commands, each a list of unquoted tokens.
function parse(command) {
  const segments = [];
  let tokens = [];
  let token = '';
  let hasToken = false;
  let quote = null;

  const endToken = () => {
    if (hasToken) tokens.push(token);
    token = '';
    hasToken = false;
  };
  const endSegment = () => {
    endToken();
    if (tokens.length) segments.push(tokens);
    tokens = [];
  };

  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (quote) {
      if (c === quote) {
        quote = null;
      } else if (c === '\\' && quote === '"' && i + 1 < command.length) {
        token += command[++i];
      } else {
        token += c;
      }
    } else if (c === "'" || c === '"') {
      quote = c;
      hasToken = true;
    } else if (c === '\\' && i + 1 < command.length) {
      token += command[++i];
      hasToken = true;
    } else if (/\s/.test(c) && c !== '\n') {
      endToken();
    } else if (';&|\n()`'.includes(c)) {
      endSegment();
    } else {
      token += c;
      hasToken = true;
    }
  }
  endSegment();
  return segments;
}

const basename = (s) => s.slice(s.lastIndexOf('/') + 1);

// Returns the name of the delete operation if the command invokes one.
function findDelete(command, depth = 0) {
  if (depth > 5) return null;

  for (const original of parse(command)) {
    let tokens = original;

    // Skip leading VAR=value assignments and wrapper commands (with flags).
    for (;;) {
      while (tokens.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(tokens[0])) {
        tokens = tokens.slice(1);
      }
      if (tokens.length && WRAPPERS.has(basename(tokens[0]))) {
        tokens = tokens.slice(1);
        while (tokens.length && tokens[0].startsWith('-')) tokens = tokens.slice(1);
        continue;
      }
      break;
    }
    if (!tokens.length) continue;

    const cmd = basename(tokens[0]);
    const args = tokens.slice(1);

    if (DELETE_COMMANDS.has(cmd)) return cmd;

    if (cmd === 'git') {
      // Skip global options to find the real subcommand.
      let i = 0;
      while (i < args.length && args[i].startsWith('-')) {
        i += GIT_OPTS_WITH_VALUE.has(args[i]) ? 2 : 1;
      }
      const sub = args[i];
      if (sub === 'rm') return 'git rm';
      if (sub === 'clean') return 'git clean';
    }

    if (cmd === 'find') {
      if (args.includes('-delete')) return 'find -delete';
      const exec = args.findIndex((a) => ['-exec', '-execdir', '-ok', '-okdir'].includes(a));
      if (exec !== -1 && DELETE_COMMANDS.has(basename(args[exec + 1] || ''))) {
        return `find ${args[exec]} ${basename(args[exec + 1])}`;
      }
    }

    // sh -c "..." / bash -c "...": check the inner command string.
    if (SHELLS.has(cmd)) {
      const c = args.findIndex((a) => /^-[a-zA-Z]*c[a-zA-Z]*$/.test(a));
      if (c !== -1 && args[c + 1] !== undefined) {
        const inner = findDelete(args[c + 1], depth + 1);
        if (inner) return inner;
      }
    }
  }
  return null;
}

let input = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (chunk) => {
  input += chunk;
});
process.stdin.on('end', () => {
  let event;
  try {
    event = JSON.parse(input);
  } catch {
    // Not JSON: fail closed so an unexpected payload cannot bypass the check.
    process.stderr.write('block-delete-commands: could not parse hook input\n');
    process.exit(2);
  }

  if (event.tool_name !== 'Bash') {
    process.exit(0);
  }

  const command = (event.tool_input && event.tool_input.command) || '';
  const match = findDelete(command);

  if (match) {
    process.stderr.write(
      `Blocked: this Bash command deletes files or directories (${match}). ` +
      'Ask the user to run it themselves if it is needed.\n'
    );
    process.exit(2);
  }

  process.exit(0);
});
