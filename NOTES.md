## SERVER (MCP)
I connect the filesystem mcp server to be able to read through the project and find files when asked. I allowed only read-only tools from the mcp server so no changes could be made to files. The specific tools allowed in the permissions.allow section are as follows
      "mcp__filesystem__read_file",
      "mcp__filesystem__read_text_file",
      "mcp__filesystem__read_media_file",
      "mcp__filesystem__read_multiple_files",
      "mcp__filesystem__list_directory",
      "mcp__filesystem__list_directory_with_sizes",
      "mcp__filesystem__directory_tree",
      "mcp__filesystem__search_files",
      "mcp__filesystem__get_file_info",
      "mcp__filesystem__list_allowed_directories"

## SKILL
I added a skill for creating new routes or making changes to exisiting routes. The description inlucdes 'a new endpoint' so that claude can see that skill and use it when looking to add a new route to the project. The skills triggering criteria is when a user states that they want to 'create a new endpoint or route'.

## Command
I added a command that looks for changes within the working project. It makes worth a shortcut because claude can look through the entire project for changed/staged and recently committed files, thus showing what has recently changed.

## Hook
I added a hook called commentHook (`.claude/hooks/commentHook.js`). It runs on the **PostToolUse** event with the matcher `Edit|Write`. PostToolUse fires *after* the edit or write has already happened, so the hook reacts to the change; it cannot prevent it.

What it enforces:
- Style (single quotes, semicolons, trailing commas): the hook runs `eslint --fix` on the written file, so the file is corrected on disk. Prettier (`.prettierrc`) was removed, and ESLint (`eslint.config.js`) now owns these rules.
- Comments: ESLint cannot write comments, so if the changed code (3+ non-blank lines) has none, the hook returns `decision: "block"` with a reason and Claude has to go back and fix the file.
- Anything ESLint cannot auto-fix is reported in that same block reason.

## Headless run
I ran the command to list all directories within this project headless, with this exact value:

`--allowedTools "mcp__filesystem__list_directory_with_sizes"`

That one tool was sufficient because listing directories is a read-only operation and `list_directory_with_sizes` already returns every entry in a directory along with its size. No read, write or search tool was needed. The tool is also in `permissions.allow` in `.claude/settings.json`, so the headless run had no permission prompt to stall on, and Claude could not use any other tool.