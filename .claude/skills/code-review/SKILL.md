---
name: code-review
description: Review code changes, git diffs, or pull requests for bugs, security risks, readability, and maintainability. Use when the user asks to review code, check a diff, or audit changes before committing.
---

# Code Review Skill

When reviewing code or git diffs, always follow this structure:

1. **Summary**: 1-2 sentences describing what the change does.
2. **Critical Issues (Must Fix)**: Bugs, security vulnerabilities, or exposed secrets.
3. **Suggestions (Nice to Have)**: Readability, naming, or maintainability improvements.
4. **Checklist**:
   - [ ] No hardcoded secrets or credentials
   - [ ] Error handling is appropriate
   - [ ] Changes stay focused on a single concern

Keep feedback concise, specific (reference file names and lines), and actionable.
