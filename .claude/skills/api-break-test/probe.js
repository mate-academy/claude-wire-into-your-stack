// Usage, from the project root: node .claude/skills/api-break-test/probe.js < cases.json
// The case format is in SKILL.md. Failing cases are results, not errors: the
// exit code is 1 only when the probe itself cannot run.
process.env.NODE_ENV = 'test'; // keeps Express from logging expected errors

const fs = require('fs');
const path = require('path');

const root = process.cwd();

function cell(value) {
  return String(value).replace(/\s+/g, ' ').replace(/\|/g, '\\|').slice(0, 100);
}

async function run() {
  const request = require(require.resolve('supertest', { paths: [root] }));
  const app = require(path.join(root, 'server.js'));
  const store = require(path.join(root, 'db', 'store.js'));

  // Every list helper (listUsers, ...) is state a rejected request must not change.
  const listers = Object.keys(store).filter((key) => /^list[A-Z]/.test(key));
  const snapshot = () => JSON.stringify(listers.map((key) => store[key]()));

  const cases = JSON.parse(fs.readFileSync(0, 'utf8'));
  const count = { PASS: 0, FAIL: 0, UNSPECIFIED: 0 };

  console.log('| Verdict | Case | Request | Expected | Got | Problem |');
  console.log('|---|---|---|---|---|---|');

  for (const c of cases) {
    store.reset();
    const before = snapshot();

    const req = request(app)[c.method.toLowerCase()](c.path).ok(() => true);
    if (c.raw !== undefined) req.set('Content-Type', c.type || 'application/json').send(c.raw);
    else if (c.body !== undefined) req.send(c.body);
    const res = await req;

    const problems = [];
    if (c.expect !== undefined && res.status !== c.expect) problems.push(`status ${res.status}`);
    if (res.status >= 500) problems.push('server error');
    if (res.status >= 400) {
      const keys = Object.keys(res.body || {});
      if (keys.length !== 1 || typeof res.body.error !== 'string') {
        problems.push('not { "error": "message" }');
      }
      if (/(\s|&nbsp;)at .+:\d+:\d+/.test(res.text || '')) problems.push('stack trace leaked');
      if (snapshot() !== before) problems.push('data changed by rejected request');
    }

    let verdict = 'PASS';
    if (problems.length > 0) verdict = 'FAIL';
    else if (c.expect === undefined) verdict = 'UNSPECIFIED';
    count[verdict] += 1;

    let sent = '';
    if (c.raw !== undefined) sent = c.raw;
    else if (c.body !== undefined) sent = JSON.stringify(c.body);

    const row = [
      verdict,
      c.name,
      `${c.method.toUpperCase()} ${c.path} ${sent}`,
      c.expect === undefined ? '-' : c.expect,
      `${res.status} ${res.type}`,
      problems.join('; '),
    ];
    console.log(`| ${row.map(cell).join(' | ')} |`);
  }

  store.reset();
  console.log(`\n${count.PASS} passed, ${count.FAIL} failed, ${count.UNSPECIFIED} unspecified`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
