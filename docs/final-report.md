# BadmintonShop – Final Project Report (M4)

## 1. Problem & Target Users
Amateur and intermediate badminton players often struggle to pick a racket that matches their playing style (attacking, defensive, all-round), wrist strength (flexible, medium, stiff), and budget. Traditional e-commerce catalogs list dozens of rackets with technical specs (`3U/4U`, `Head Heavy`, `Extra Stiff`) without helping players match those specs to their own game.

**BadmintonShop** solves this by combining a full-stack badminton e-commerce platform (Web + Mobile + Admin Portal) with an interactive **4-step Racket Finder** recommendation engine backed by real product data.

---

## 2. Solution & Architecture
- **Web App (`BadmintonShop-Web`):** React 19, Vite 8, React Router 7, Tailwind CSS v4, Recharts (Admin dashboard). Deployed on **Vercel**.
- **Mobile App (`BadmintonShop-FE`):** Expo SDK 54 / React Native 0.81 sharing the same REST API.
- **Backend (`BadmintonShop-BE`):** Node.js, Express 5, Mongoose, Socket.io (real-time support chat), Multer (product image uploads), Bcryptjs (password hashing). Deployed on **Render**.
- **Database:** **MongoDB Atlas** (`badmintonshop` database seeded with 60 products across rackets, shoes, shirts, bags, and accessories).

```text
Browser (Vercel - React/Vite) ──► Express REST API (Render) ──► MongoDB Atlas
Expo Mobile App (RN)          ──►         │
                                  GitHub Actions CI (Vitest + Playwright + Semgrep)
```

---

## 3. Working with AI Coding Agents
- **Project Memory (`CLAUDE.md`):** Documented exact test commands, DB isolation rules, design-token rules (`tokens.css`), and security guardrails (*"Never change tests to make them pass without asking"*).
- **Custom Automations (`.claude/` & `.mcp.json`):**
  - `/test-and-fix`: Runs tests and fixes only source code (never tests), capped at 3 retries.
  - `/pr-description`: Generates structured PR descriptions from `git diff`.
  - `code-reviewer` subagent: Strictly read-only (`Read, Grep, Glob, Bash` — no `Edit`/`Write`) pre-PR reviewer.
  - **Playwright MCP (`.mcp.json`):** Official `@playwright/mcp@latest` for live UI verification.
- **What went wrong & how we caught it:**
  - When web unit tests crashed with `Invalid hook call`, the agent's first hypothesis patched `vitest.config.js` aliases — which failed. Inspecting `npm ls react react-dom` revealed a stale duplicate `react@19.2.7` in `BadmintonShop-Web/node_modules` vs. `19.1.0` at root, fixed via root `overrides`.

---

## 4. Quality Assurance, Testing & CI
- **23 Automated Unit, API & Security Tests (`npm test`):**
  - `BadmintonShop-BE/tests/products.test.js` (8 tests): pagination, category filter, search, sorting, 404 handling, CRUD lifecycle, 401 unauthorized review.
  - `BadmintonShop-BE/tests/auth-cart.test.js` (6 tests): email validation, registration/duplicate username, login success/failure, 403 admin portal isolation, cart add & stock-limit rejection.
  - `BadmintonShop-BE/tests/security.test.js` (3 tests): verifies no plaintext password logging, blocks NoSQL operator injection, escapes `$regex` metacharacters.
  - `BadmintonShop-Web/tests/` (6 tests): `ProductCard` and `RacketFinderPage` behavior.
- **1 End-to-End Playwright Test (`npm run test:e2e`):** Spins up an isolated in-memory test server (`e2e/test-server.js`) + Vite dev server and executes the full 4-step Racket Finder flow into `/shop` using role-based locators.
- **Weak-Test Hunt:** Replaced generic `expect(res.status).toBeDefined()` assertions with strict status + body + error-message checks (see `docs/labs/LAB04_TESTING_LOG.md`).
- **GitHub Actions CI (`.github/workflows/ci.yml`):** Runs `test` (Vitest + Playwright) and `security` (Semgrep SAST) on every PR and push to `main`.

---

## 5. Security Hardening & Operations
- **3 Real Vulnerabilities Fixed (Lab 07 – `docs/security-report.md`):**
  1. Removed plaintext password interpolation from server login logs (`authController.js`).
  2. Blocked MongoDB NoSQL operator injection (`{ "$ne": null }`) via strict `typeof === 'string'` validation (`authController.js`).
  3. Escaped regex metacharacters in product search to prevent Regex Injection / ReDoS (`productController.js`).
  4. Pinned GitHub Actions to 40-char commit SHAs, added `sha384` SRI hash to CDN stylesheet, and refactored `vercel-install.mjs` to `execFileSync`.
- **Accessibility & Design Tokens (Lab 06):** Created `BadmintonShop-Web/src/styles/tokens.css` and fixed top 5 accessibility issues (search labels, nested `<main>`, icon button `aria-label`, keyboard theme toggle, `:focus-visible`).
- **Deployment & Postmortem (Lab 09):** Deployed Backend to Render + MongoDB Atlas (60 products) and Frontend to Vercel; documented `docs/runbook.md` and `docs/postmortem-drill.md`.

---

## 6. Next Steps
- Introduce signed JWT middleware across all user/admin endpoints for full server-side ownership enforcement.
- Add online payment gateway integration (VNPay / Stripe) and automated order confirmation emails.
- Expand E2E coverage to checkout and admin product management flows.
