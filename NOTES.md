I connected the filesystem MCP server to the project naming it 'local-docs', pointing at a local folder which would be used to hold project documentation. I added an Allow permission for read\_file only and Deny permissions so that the folder is read-only through local-docs. I tested that both permissions work as intended.



I asked Claude to suggest a suitable skill to be added to the project, and it suggested and created an add-endpoint skill. Its description is worded so that it is called when a new endpoint is required in the project. It avoids unrelated requests by only being called when asked to add, create or extend a route. This skill ensures things like validation, data access, tests and docs are all considered.



A new command named 'check' has been added. This runs the linter, tests and does a comparison between routes and 'docs/api.md' to ensure there are no differences. This command should be run before committing changes.



The 'lint' hook that I've added is intended to be run after Claude edits a Javascript file, and it runs ESLint on that file, and any errors are then fed back to Claude to fix. This hook is set to be 'PostToolUse', reacting on matching on 'Edit|Write'. The lint.js file it executes checks that the file it is being asked to process is a JavaScript file. Project users need to ensure that ESLint is installed themselves.



I finally ran the following headless command:

'claude -p "check that the api.md is not missing any routes" --allowedTools "Bash(npm test),Bash(npm run lint)"'.

The headless request succeeded and the response from Claude was as expected given the request, reporting no missing routes from the api.md file.

