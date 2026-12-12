'use strict';

const { readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { createInterface } = require('node:readline');

const reference = resolve(__dirname, '../../docs/api.md');
const tool = 'read_api_reference';
const supportedVersions = new Set(['2024-11-05', '2025-03-26', '2025-06-18', '2025-11-25']);
const input = createInterface({ input: process.stdin, crlfDelay: Infinity });
const respond = (message) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...message }) + '\n');
const fail = (id, code, message) => respond({ id, error: { code, message } });

input.on('line', (line) => {
  let request;
  try { request = JSON.parse(line); } catch { return fail(null, -32700, 'Parse error'); }
  if (!request || request.jsonrpc !== '2.0' || typeof request.method !== 'string') {
    return fail(request?.id ?? null, -32600, 'Invalid request');
  }
  if (request.method === 'exit' && request.id == null) {
    input.close();
    process.stdout.write('', () => process.exit(0));
    return;
  }
  if (request.id == null) return;
  const { id, method, params } = request;
  switch (method) {
    case 'initialize': {
      const version = params?.protocolVersion;
      return respond({ id, result: {
        protocolVersion: supportedVersions.has(version) ? version : '2025-03-26',
        capabilities: { tools: {} },
        serverInfo: { name: 'course-docs', version: '1.0.0' },
      } });
    }
    case 'ping':
      return respond({ id, result: {} });
    case 'tools/list':
      return respond({ id, result: { tools: [{
        name: tool,
        description: 'Read the route and response contract for this Course API from docs/api.md.',
        inputSchema: { type: 'object', properties: {}, additionalProperties: false },
        annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      }] } });
    case 'tools/call':
      if (params?.name !== tool || (params.arguments != null &&
        (typeof params.arguments !== 'object' || Array.isArray(params.arguments) || Object.keys(params.arguments).length > 0))) {
        return fail(id, -32602, 'Unknown tool or unexpected arguments');
      }
      try {
        return respond({ id, result: { content: [{ type: 'text', text: readFileSync(reference, 'utf8') }] } });
      } catch {
        return respond({ id, result: { isError: true, content: [{ type: 'text', text: 'The local API reference could not be read.' }] } });
      }
    default:
      return fail(id, -32601, 'Method not found');
  }
});
