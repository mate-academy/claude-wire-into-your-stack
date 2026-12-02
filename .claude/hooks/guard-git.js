// PreToolUse hook: blocks force pushes, and commits or pushes to main.
// Reads the tool call as JSON on stdin. Exit code 2 blocks it and shows stderr to Claude.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const PROTECTED = 'main';

// Splits a command line into simple commands, each a list of words, keeping
// quoted text together so that a commit message is never read as a command.
function parse(line) {
  const text = line.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\s|$)/g, '$3');
  const commands = [];
  let words = [];
  let word = null;
  let quote = null;
  const endWord = () => {
    if (word !== null) words.push(word);
    word = null;
  };
  const endCommand = () => {
    endWord();
    if (words.length > 0) commands.push(words);
    words = [];
  };
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === '\\' && quote === '"' && text[i + 1] === '"') word += text[(i += 1)];
      else if (ch === quote) quote = null;
      else word += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      word = word === null ? '' : word;
    } else if (/[;&|(){}\n]/.test(ch)) endCommand();
    else if (/\s/.test(ch)) endWord();
    else word = (word === null ? '' : word) + ch;
  }
  endCommand();
  return commands;
}

function currentBranch(dir) {
  try {
    const options = { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] };
    return execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], options).trim();
  } catch {
    return null; // detached HEAD or not a repository
  }
}

function resolveDir(base, target) {
  const native = process.platform === 'win32' ? target.replace(/^\/([a-z])(?=\/|$)/i, '$1:/') : target;
  const dir = path.resolve(base, native);
  return fs.existsSync(dir) ? dir : base;
}

function checkPush(args, branch) {
  const flags = args.filter((a) => a.startsWith('-'));
  if (flags.some((a) => /^--force(-with-lease)?(=|$)/.test(a) || /^-[a-z]*f[a-z]*$/i.test(a) || a === '--mirror')) {
    return 'force push is not allowed';
  }
  const [, ...refs] = args.filter((a) => !a.startsWith('-'));
  if (refs.some((ref) => ref.startsWith('+'))) return 'force push is not allowed';
  const targets = refs.map((ref) => {
    const target = ref.split(':').pop().replace(/^refs\/heads\//, '');
    return target === 'HEAD' || target === '@' ? branch : target;
  });
  if (refs.length === 0) targets.push(branch);
  if (targets.includes(PROTECTED) || flags.includes('--all')) return `pushing to ${PROTECTED} is not allowed`;
  return null;
}

function check(line, cwd) {
  let dir = cwd;
  let newBranch = null; // set when an earlier command in the same line switches branch
  for (const words of parse(line)) {
    const at = words.findIndex((w) => !/^\w+=/.test(w));
    if (at === -1) continue;
    const name = words[at];
    const rest = words.slice(at + 1);
    if (/^(cd|Set-Location)$/i.test(name) && rest.length > 0) {
      dir = resolveDir(dir, rest[rest.length - 1]);
      newBranch = null;
      continue;
    }
    if (!/^(.*[\\/])?git(\.exe)?$/i.test(name)) continue;

    let repo = dir;
    while (rest.length > 0 && rest[0].startsWith('-')) {
      const option = rest.shift();
      if (option === '-C') repo = resolveDir(repo, rest.shift() || '.');
      else if (option === '-c') rest.shift();
    }
    const [sub, ...args] = rest;
    const branch = newBranch || currentBranch(repo);

    if (sub === 'checkout' || sub === 'switch') {
      const create = args.findIndex((a) => /^-[bBcC]$/.test(a));
      if (create !== -1) newBranch = args[create + 1] || newBranch;
      else if (sub === 'switch' || args[0] === PROTECTED) newBranch = args[0] || newBranch;
    } else if (sub === 'commit' && branch === PROTECTED) {
      return `committing to ${PROTECTED} is not allowed`;
    } else if (sub === 'push') {
      const reason = checkPush(args, branch);
      if (reason) return reason;
    }
  }
  return null;
}

const input = JSON.parse(fs.readFileSync(0, 'utf8'));
const reason = check(input.tool_input?.command || '', input.cwd || process.cwd());
if (reason) {
  console.error(`Blocked by guard-git: ${reason}. Use a feature branch and a normal push.`);
  process.exitCode = 2;
}
