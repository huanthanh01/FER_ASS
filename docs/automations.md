# Lab 05 – Agent Automations Write-Up

This document describes the project-scoped agent automations added to the BadmintonShop monorepo so every team member gets the same workflows out of the box.

---

## 1. Custom Slash Command: `/test-and-fix`

- **Location:** `.claude/commands/test-and-fix.md`
- **Goal:** Replaces the repetitive prompt *"run the tests, find out why they failed, fix the bug in source code without touching the tests, and re-run until green."*
- **Design:**
  - **Type:** Custom Slash Command.
  - **Inputs:** Optional `$ARGUMENTS` (specific test file or workspace pattern). Defaults to `npm test` (both `BadmintonShop-BE` and `BadmintonShop-Web` suites).
  - **Outputs:** One-line pass summary if green; otherwise a failure-and-fix table, list of modified files, and any unresolved issues.
  - **Tools allowed:** Standard agent tools, constrained by explicit prompt instructions to only edit source files and retry at most 3 times.
  - **Why:** Running tests, reading stack traces, patching bugs, and re-verifying is the most frequent loop during feature development and bug fixing.
- **How to run it:**
  ```text
  /test-and-fix
  /test-and-fix BadmintonShop-BE/tests/products.test.js
  ```
- **Before vs. after:**
  - *Before:* ~5–10 minutes per failure cycle manually copying stack traces, reminding the agent not to modify test assertions, and re-running commands.
  - *After:* ~1–2 minutes with a single command, consistent summary table, and automatic 3-attempt cap so the agent never loops infinitely.
- **Safety:**
  - Explicitly forbids editing files under `tests/`, `e2e/`, or `vitest.config.*`.
  - Forbids weakening assertions or hard-coding test values; if a test seems wrong, the agent must stop and ask.
  - Hard cap of **3 retry iterations** to prevent runaway edits or token burn.

---

## 2. Read-Only Subagent: `code-reviewer`

- **Location:** `.claude/agents/code-reviewer.md`
- **Goal:** Replaces the repeated pre-PR checklist (*"review my diff against conventions, security, and test quality before I open a PR"*).
- **Design:**
  - **Type:** Specialized Subagent with isolated context.
  - **Inputs:** Current branch diff (`git diff main...HEAD`) and `CLAUDE.md`.
  - **Outputs:** Severity-ranked findings (`[HIGH|MED|LOW] file:line – problem – suggested fix`) ending with `Ready for PR: yes/no`.
  - **Tools allowed:** `Read, Grep, Glob, Bash` only (strictly **no** `Edit` or `Write` tools).
  - **Why:** Separating the reviewer into a dedicated subagent prevents author bias and guarantees the reviewer cannot accidentally alter code while reviewing.
- **How to run it:**
  ```text
  Use the code-reviewer subagent on my branch.
  ```
- **Before vs. after:**
  - *Before:* ~10–15 minutes manually scanning diffs across Backend/Web/FE or writing long review prompts; easy to miss missing auth checks or weak tests.
  - *After:* ~1 minute to get a structured, consistent checklist covering correctness, test quality, DB isolation, and security.
- **Safety:**
  - Enforced at the **tool-permission level** (`tools: Read, Grep, Glob, Bash` — file-editing tools are omitted completely) plus an explicit instruction not to edit, create, or delete any file.

---

## 3. Project MCP Server: Playwright MCP

- **Location:** `.mcp.json`
- **Goal:** Replaces manual browser-click verification after UI changes (starting the web app, filling forms, checking list updates, and taking visual screenshots).
- **Design:**
  - **Type:** Project-scoped MCP Server (`npx @playwright/mcp@latest`, official Microsoft Playwright MCP).
  - **Inputs:** Natural-language browser interaction instructions (navigate, click, fill, assert, screenshot).
  - **Outputs:** Live DOM/accessibility snapshots, console/network diagnostics, and screenshots.
  - **Tools allowed:** Playwright browser automation tools exposed by `@playwright/mcp`.
  - **Why:** Lets the agent verify real UI flows on `http://localhost:5173` (e.g., Racket Finder quiz, Shop filtering, Cart flow) without writing throwaway scripts.
- **How to run it:**
  1. Restart Claude Code and run `/mcp` to confirm `playwright` is connected.
  2. Prompt example:
     ```text
     Start the dev server, then use the Playwright tools to open http://localhost:5173/racket-finder,
     complete the 4-step quiz, verify that recommended rackets appear, and take a screenshot of the final state.
     ```
- **Before vs. after:**
  - *Before:* Manually switching to Chrome, clicking through 4 quiz steps or admin CRUD forms after every UI tweak (~3–5 minutes per check).
  - *After:* Agent drives the browser directly and captures verification evidence in ~30–60 seconds.
- **Safety:**
  - Only uses the official `@playwright/mcp@latest` package (no third-party/unverified MCP servers).
  - Always pointed at local dev/test servers (`http://localhost:5173` / `e2e/test-server.js`) so it never touches production data or external accounts.

---

## 4. Bonus Slash Command: `/pr-description`

- **Location:** `.claude/commands/pr-description.md`
- **Goal:** Standardizes PR descriptions directly from `git diff main...HEAD`, including test results and which automations were used.
- **How to run it:** `/pr-description` (or `/pr-description main`).
- **Safety:** Read-only git inspection; explicitly forbids modifying files or running destructive git commands.

---

## Risks of Giving an Agent Too Many Tools (Exit Ticket)

1. **Expanded blast radius:** If a reviewer or read-only helper has write/shell/network tools, a misunderstood prompt or prompt injection (e.g. from an untrusted webpage or external API) can modify code, delete files, or exfiltrate secrets (`.env`).
2. **Context bloat & wrong tool choice:** Loading dozens of MCP tools consumes context tokens and makes the agent more likely to pick an unintended tool.
3. **How we limit it:**
   - Apply **least privilege** per subagent (e.g. `code-reviewer` only receives `Read, Grep, Glob, Bash` — no `Edit`/`Write`).
   - Only enable **official/approved MCP servers** in `.mcp.json` and scope them to local dev/test environments.
   - Enforce explicit guardrails and retry caps in slash commands and `CLAUDE.md`.
