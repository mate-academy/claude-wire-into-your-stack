'use strict';

const { readFileSync, realpathSync } = require('node:fs');
const { resolve, relative, isAbsolute, sep } = require('node:path');
const { spawnSync } = require('node:child_process');
const root = resolve(__dirname, '../..');
let event;
try { event = JSON.parse(readFileSync(0, 'utf8')); } catch { process.exit(0); }
if (event?.hook_event_name !== 'PostToolUse' || !['Edit', 'Write', 'MultiEdit'].includes(event.tool_name)) process.exit(0);
const path = event.tool_input?.file_path;
if (typeof path !== 'string') process.exit(0);

let file;
try { file = realpathSync(resolve(root, path)); } catch { process.exit(0); }
const fromRoutes = relative(realpathSync(resolve(root, 'routes')), file);
if (!fromRoutes || isAbsolute(fromRoutes) || fromRoutes === '..' || fromRoutes.startsWith('..' + sep) || !fromRoutes.endsWith('.js')) process.exit(0);
const check = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8', shell: false, timeout: 5000 });
if (check.status === 0) process.exit(0);
process.stderr.write('Route syntax check failed after the edit. Fix the edited route before continuing.\n' + (check.stderr || check.error?.message || ''));
process.exit(2);
