# AI Engineering Log – Thanh Anh Huan

## Session 04 – Testing with AI
- **What I did:** Built a zero-side-effect test suite across the monorepo using Vitest, Supertest, `mongodb-memory-server`, React Testing Library, and Playwright E2E (`e2e/test-server.js` + `e2e/racket-finder.spec.js`), plus GitHub Actions CI.
- **Challenge & verification:** Web component tests failed with `Invalid hook call` due to duplicate React `19.2.7` vs. `19.1.0` in the workspace. AI's first fix (Vite aliases) failed; running `npm ls react react-dom` exposed the true root cause, fixed with root `overrides`.
- **Weak-test hunt:** Replaced vague `expect(res.status).toBeDefined()` with exact `400` + `success: false` + error-message regex checks.

## Session 05 – Extending the Agent
- **What I did:** Created project-scoped automations in `.claude/commands/test-and-fix.md`, `.claude/commands/pr-description.md`, read-only subagent `.claude/agents/code-reviewer.md`, and `.mcp.json` (Playwright MCP), documented in `docs/automations.md`.
- **Takeaway:** Restricting `code-reviewer` to `Read, Grep, Glob, Bash` (no `Edit`/`Write`) enforces least privilege at the tool layer, not just via prompt instructions.

## Session 06 – Rapid UI & Accessibility
- **What I did:** Created `BadmintonShop-Web/src/styles/tokens.css`, added the design-token rule to `CLAUDE.md`, audited accessibility, and applied 5 non-breaking fixes (`ShopPage.jsx`, `ProductCard.jsx`, `FloatingThemeToggle.jsx`, `:focus-visible`). Re-ran all 20 unit/API tests + E2E to confirm zero regressions.

## Session 07 – Secure AI Code
- **What I did:** Audited the codebase with `npm audit`, Semgrep, and manual review. Fixed 3 real vulnerabilities at the root cause (plaintext password logging, NoSQL operator injection, unescaped `$regex` search), added 3 regression tests in `BadmintonShop-BE/tests/security.test.js`, pinned GitHub Action SHAs, and added SRI integrity hash to `index.html`.
- **Takeaway:** Semgrep in CI caught real issues even in our own build helper script (`vercel-install.mjs`), proving automated SAST catches regressions immediately.

## Session 08 – Code Review & Debugging
- **What I did:** Compiled quantitative Human vs. AI review comparison (`docs/review-comparison.md`) and 5-step bug-hunt log (`docs/bug-hunt.md`).
- **Takeaway:** AI review excelled at spotting mechanical security bugs 5x faster, while humans were essential for business-rule fallbacks, domain copy, and rejecting false positives (33.3% of AI comments).

## Session 09 – Deploy & Operate
- **What I did:** Provisioned MongoDB Atlas (60 seeded products), deployed `BadmintonShop-BE` on Render, and deployed `BadmintonShop-Web` on Vercel. Diagnosed and resolved Linux native binding (`rolldown`) and case-sensitive import (`Auth/`) failures, documented in `docs/runbook.md` and `docs/postmortem-drill.md`.

---

## Final Reflection (Session 10)
Working with AI coding agents across the full software lifecycle changed how I think about engineering: **writing code is no longer the bottleneck — verification, specifications, and architectural judgment are.**

1. **What surprised me most:** Agents can scaffold tests, CI pipelines, and security patches in minutes, yet still confidently propose the wrong fix (like patching Vite aliases instead of checking `npm ls`, or missing Windows-vs-Linux file casing). Treating every AI output as a hypothesis to be verified with real commands and tests saved hours.
2. **Skills that matter most going forward:** Reading logs and stack traces accurately, writing strong non-trivial tests that catch real regressions, designing least-privilege guardrails (`CLAUDE.md`, read-only subagents, SAST in CI), and understanding production environments (Linux vs. Windows, env vars, DB networking).
3. **What I will carry into future projects:** Always set up isolated automated tests + CI early, never let an agent modify tests to make them pass, and keep a short runbook and security checklist in every repository from day one.
