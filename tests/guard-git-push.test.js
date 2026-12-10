const test = require('node:test');
const assert = require('node:assert');
const { checkCommand } = require('../.claude/hooks/guard-git-push');

const blocked = [
  'git push origin main',
  'git push origin master',
  'git push origin HEAD:main',
  'git push origin feature:refs/heads/main',
  'git push origin :main',
  'git push --delete origin main',
  'git push --force origin feature',
  'git push -f origin feature',
  'git push -uf origin feature',
  'git push origin +feature',
  'git status && git push origin main',
  'GIT_TRACE=1 git push origin main',
  'git -C some/dir push origin main',
  'git push --dry-run origin main',
];

const allowed = [
  'git push --force-with-lease=refs/heads/main origin feature',
  'git push --force-with-lease origin feature',
  'git push main feature',
  'git push -o main origin feature',
  'git push --push-option main origin feature',
  'git push -u origin add-endpoint-skill',
  'git push origin',
  'echo "never git push origin main"',
  "printf '%s' 'git push --force origin feature'",
  'git log --oneline main',
  'ls -la',
];

for (const command of blocked) {
  test(`guard blocks: ${command}`, () => {
    assert.ok(checkCommand(command), 'expected a block reason');
  });
}

for (const command of allowed) {
  test(`guard allows: ${command}`, () => {
    assert.equal(checkCommand(command), null);
  });
}
