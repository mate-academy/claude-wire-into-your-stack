// Guard Claude's file-edit tools, not shell commands or arbitrary programs.
const fs = require('node:fs');
const path = require('node:path');

function deny(reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
}

try {
  const input = JSON.parse(fs.readFileSync(0, 'utf8'));
  if (['Write', 'Edit', 'MultiEdit'].includes(input.tool_name)) {
    const file = input.tool_input?.file_path;
    if (typeof file !== 'string' || !file) {
      deny('Cannot validate the target file path.');
    } else {
      const resolved = path.resolve(input.cwd || process.cwd(), file);
      const targets = [resolved];
      if (fs.existsSync(resolved)) targets.push(fs.realpathSync(resolved));
      const protectedFile = targets.some(target => {
        const name = path.basename(target);
        return name === '.env' || (name.startsWith('.env.') && name !== '.env.example');
      });
      if (protectedFile) {
        deny('Project file-edit guard: Write/Edit/MultiEdit cannot change .env or .env.*. Use .env.example for placeholders.');
      }
    }
  }
} catch {
  deny('Environment-file guard could not validate hook input.');
}
