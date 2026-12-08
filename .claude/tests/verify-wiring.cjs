'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '../..');
const settings = JSON.parse(fs.readFileSync(path.join(root, '.claude/settings.json'), 'utf8'));
const config = JSON.parse(fs.readFileSync(path.join(root, '.mcp.json'), 'utf8'));
assert.deepEqual(settings.permissions.allow, ['mcp__course-docs__read_api_reference']);
const spec = config.mcpServers['course-docs'];
const mcpRequest = (id, method, params) => JSON.stringify({ jsonrpc: '2.0', id, method, params });
const mcp = spawnSync(spec.command, spec.args, {
  cwd: root, encoding: 'utf8', timeout: 5000, input: [
    mcpRequest(1, 'initialize', { protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'smoke-test', version: '1' } }),
    JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }),
    mcpRequest(2, 'tools/list'),
    mcpRequest(3, 'tools/call', { name: 'read_api_reference', arguments: {} }),
    mcpRequest(4, 'tools/call', { name: 'read_api_reference', arguments: { path: '../other.md' } }),
    mcpRequest(5, 'tools/call', { name: 'write_file', arguments: {} }),
  ].join('\n') + '\n',
});
assert.equal(mcp.status, 0, mcp.stderr || mcp.error?.message);
const messages = mcp.stdout.trim().split('\n').map(JSON.parse);
assert.equal(messages.length, 5);
assert.equal(messages[0].result.protocolVersion, '2025-03-26');
assert.deepEqual(messages[1].result.tools.map(({ name }) => name), ['read_api_reference']);
assert.equal(messages[2].result.content[0].text, fs.readFileSync(path.join(root, 'docs/api.md'), 'utf8'));
assert.equal(messages[3].error.code, -32602);
assert.equal(messages[4].error.code, -32602);
console.log('PASS: read-only MCP initialize, discover, read and reject out-of-scope calls');

const [group] = settings.hooks.PostToolUse;
assert.equal(group.matcher, 'Edit|Write|MultiEdit');
const [exe, hook] = group.hooks[0].command.split(' ');
const fixture = fs.mkdtempSync(path.join(os.tmpdir(), 'kodree-48-hook-'));
try {
  fs.mkdirSync(path.join(fixture, '.claude/hooks'), { recursive: true });
  fs.mkdirSync(path.join(fixture, 'routes'));
  fs.copyFileSync(path.join(root, hook), path.join(fixture, hook));
  fs.writeFileSync(path.join(fixture, 'routes/valid.js'), 'const ok = 1;\n');
  fs.writeFileSync(path.join(fixture, 'routes/invalid.js'), 'const broken = ;\n');
  fs.writeFileSync(path.join(fixture, 'ignored.js'), 'const broken = ;\n');
  const run = (file_path, tool_name = 'Edit') => spawnSync(exe, [hook], {
    cwd: fixture, encoding: 'utf8', timeout: 5000,
    input: JSON.stringify({ hook_event_name: 'PostToolUse', tool_name, tool_input: { file_path } }),
  });
  assert.equal(run(path.join(fixture, 'routes/valid.js')).status, 0);
  const invalid = run('routes/invalid.js', 'Write');
  assert.equal(invalid.status, 2);
  assert.match(invalid.stderr, /Route syntax check failed/);
  assert.equal(run('ignored.js').status, 0);
  assert.equal(run('routes/invalid.js', 'Bash').status, 0);
  console.log('PASS: configured hook accepts valid syntax, reports invalid syntax, ignores unrelated paths and tools');
} finally {
  for (const item of ['.claude/hooks/check-route-syntax.cjs', 'routes/valid.js', 'routes/invalid.js', 'ignored.js']) {
    fs.rmSync(path.join(fixture, item), { force: true });
  }
  for (const dir of ['.claude/hooks', '.claude', 'routes', '.']) fs.rmdirSync(path.join(fixture, dir));
}

const skill = fs.readFileSync(path.join(root, '.claude/skills/course-api-route/SKILL.md'), 'utf8');
const command = fs.readFileSync(path.join(root, '.claude/commands/route-check.md'), 'utf8');
assert.match(skill, /^---\r?\nname: course-api-route\r?\ndescription:/);
assert.match(command, /\$ARGUMENTS/);
console.log('PASS: project skill frontmatter and slash-command argument structure');
