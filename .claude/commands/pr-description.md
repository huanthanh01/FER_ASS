---
description: Generate a structured Pull Request description from git diff main...HEAD
argument-hint: [optional base branch, defaults to main]
---
Generate a concise, accurate Pull Request description for the current branch:

1. Determine the base branch (`$ARGUMENTS` or `main` if not provided).
2. Run `git status --short`, `git log <base>..HEAD --oneline`, and `git diff <base>...HEAD --stat` to inspect all changes.
3. Do **NOT** edit any files or run destructive git commands.
4. Output a ready-to-paste PR description with these sections:
   - **Summary**: 2–4 bullet points describing what changed and why.
   - **Key Files Changed**: grouped by workspace (`BadmintonShop-BE`, `BadmintonShop-Web`, `BadmintonShop-FE`, `e2e`, `docs`, `.claude`).
   - **Automations Used**: list any slash commands, subagents, or MCP tools used during development.
   - **Testing & Verification**: commands run (`npm test`, `npm run test:e2e`) and their results.
   - **Checklist**: confirms no secrets committed, no weakened tests, and CI green.
