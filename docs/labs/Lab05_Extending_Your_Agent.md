# Lab 05 – Extending Your Agent: Commands, Subagents & MCP

| | |
|---|---|
| **Session** | 5 / 10 |
| **Time** | 70 minutes in class + team work before Session 6 |
| **Work mode** | Team, split into pairs |
| **LOs** | LO5 (extending coding agents) |
| **You will submit** | 2 automations committed in `.claude/` + write-up · Feature 4 built using them |

## Learning goals
1. Turn a workflow you repeat into a **custom slash command** or **skill**.
2. Create a **subagent** with one clear role and a limited set of tools.
3. Connect an existing **MCP server** to Claude Code and use its tools.
4. (Stretch) Build a small MCP server that wraps a public API.
5. Explain the risks of giving an agent too many tools.

## Where things live (project scope, committed to Git)

| Extension | Location | What it is |
|-----------|----------|-----------|
| Slash command | `.claude/commands/<name>.md` | A reusable prompt you run with `/<name> [arguments]` |
| Skill | `.claude/skills/<name>/SKILL.md` | Instructions (plus optional scripts) that the agent loads automatically when the task matches the skill's description |
| Subagent | `.claude/agents/<name>.md` | A specialised assistant with its own system prompt, its own context and a limited tool set |
| MCP server | `.mcp.json` (added via `claude mcp add --scope project`) | Connects external tools/data through the Model Context Protocol |

> File formats can change between versions. Check the Claude Code docs (Slash commands, Skills, Subagents, MCP) if something doesn't load. `/agents` and `/mcp` show what is currently loaded.

---

## Part A – Find the repetition (10 minutes)

As a team, list 3–5 things you asked the agent to do **more than twice** in the last two weeks. Examples:
- "Run the tests, and if something fails, fix it and run them again"
- "Add a new CRUD endpoint with zod validation and tests"
- "Update the README/API docs after changing routes"
- "Review my diff before I open a PR"

Choose **2** to automate. Each pair builds one.

## Part B – Automation option 1: a slash command (20 minutes)

Example: `.claude/commands/test-and-fix.md`
```markdown
---
description: Run the test suite, fix failures in source code (never in tests), repeat up to 3 times
argument-hint: [optional test file or pattern]
---
Run `npm test $ARGUMENTS`.

If all tests pass, reply with a one-line summary and stop.

If tests fail:
1. Summarise each failure in one line (test name → reason).
2. Fix the SOURCE code. Do NOT edit files under tests/ or e2e/.
   If you believe a test is wrong, stop and explain why instead.
3. Run the tests again. Repeat at most 3 times.

Finish with: a table of failures and fixes, the files you changed, and anything you could not fix.
```
Use it: `/test-and-fix server/tests/events.test.ts`

Other ideas: `/new-endpoint <resource>` (scaffold route + zod schema + tests using your conventions), `/pr-description` (write a PR description from `git diff main`).

## Part C – Automation option 2: a subagent (20 minutes)

Example: `.claude/agents/code-reviewer.md`
```markdown
---
name: code-reviewer
description: Reviews the current branch's changes against the PRD and CLAUDE.md before a PR is opened. Use proactively after a feature is implemented.
tools: Read, Grep, Glob, Bash
---
You are a strict but helpful senior reviewer for this repository.

1. Run `git diff main...HEAD` to see the changes.
2. Read docs/PRD.md for the related user story and CLAUDE.md for conventions.
3. Review for: correctness vs acceptance criteria, missing tests, error handling,
   security (input validation, auth checks on the server, secrets), naming and readability.
4. Do NOT edit any file. Output a list of findings:
   [severity HIGH/MED/LOW] file:line – problem – suggested fix
5. End with "Ready for PR: yes/no".
```
Notice the `tools` line: the reviewer can read and run commands but **cannot edit** files. Use it by asking: *"Use the code-reviewer subagent on my branch."*

Other ideas: a `test-writer` subagent that only writes tests, or a `docs-writer` subagent that updates `docs/API.md` from the routes.

## Part D – Connect an existing MCP server (10 minutes)

Connect the **Playwright MCP server**, which lets the agent open a browser and use your app:
```bash
claude mcp add --scope project playwright -- npx @playwright/mcp@latest
```
Restart Claude Code, type `/mcp` to check it's connected, then try:
```
Start the dev server, then use the Playwright tools to open http://localhost:5173,
create a new <entity> through the UI, and tell me whether the list updates correctly.
Take a screenshot of the final state.
```
Commit `.mcp.json` so the whole team gets the same setup.

> **Only use MCP servers from official or instructor-approved sources.** An MCP server runs code on your machine and can read what the agent sends to it.

## Part E – Stretch: build your own MCP server (optional, +bonus in the log)

`Instructor/demos/weather-mcp/weather-mcp-server.mjs` shows a minimal MCP server in about 60 lines. It wraps the free Open-Meteo API (no API key needed). Steps:
```bash
mkdir mcp-weather && cd mcp-weather
npm init -y && npm pkg set type=module
npm install @modelcontextprotocol/sdk zod
# copy weather-mcp-server.mjs here, then from your project folder:
claude mcp add weather -- node /absolute/path/to/mcp-weather/weather-mcp-server.mjs
```
Ideas for your own server: a server that wraps a public API your product needs (holidays, exchange rates, a university timetable…), with **at least 2 tools** and friendly error messages.

---

## Write-up (`docs/automations.md`)
For **each** automation:
1. **Goal** – which repeated task it replaces.
2. **Design** – type (command/skill/subagent/MCP), inputs, outputs, tools allowed, and why.
3. **How to run it** – exact command or prompt.
4. **Before vs. after** – how long the task took manually and with the automation; quality differences.
5. **Safety** – what it is *not* allowed to do and how you enforced that.

## Feature 4
Build the next Must user story **using at least one of your automations**, and mention this in the PR description.

## Deliverables (before Session 6)
| Item | Evidence |
|------|----------|
| 2 automations | files in `.claude/commands`, `.claude/skills`, `.claude/agents` or `.mcp.json` |
| Write-up | `docs/automations.md` |
| Feature 4 merged | PR that mentions the automation used |

## Grading (team increment 0 / 1 / 2)
- **2:** both automations work for another team member, save real time, and are documented with safety notes.
- **1:** automations exist but are trivial (e.g. just "run tests") or not documented.
- **0:** none.

## Exit ticket
Name one risk of giving an agent **more tools**, and how you would limit it.
