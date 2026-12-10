# Demo Day Slide Deck Outline (Max 8 Slides)

> Export these 8 slides to PDF (`docs/demo-day.pdf`) using Canva / Google Slides / Marp before Session 10.

---

### Slide 1 – Problem & User
- **Title:** BadmintonShop – Smart Racket Finder & E-Commerce
- **User:** Amateur & intermediate badminton players in Vietnam.
- **Pain:** Confusing racket specs (`3U/4U`, `Head Heavy`, `Extra Stiff`) make choosing the right racket hard; existing shops only list static grids.

### Slide 2 – Solution
- **Value Proposition:** Interactive 4-step **Racket Finder** + full-stack Badminton Shop (Web + Mobile + Admin Portal) powered by real product data.
- *(Insert 1 clean screenshot of the Racket Finder & Shop UI)*

### Slide 3 – Live Demo (Switch to Browser – Public URL)
- Open live Vercel URL (pre-warmed 5–10 minutes before slot!).
- Flow: **Racket Finder (4 steps)** → real recommendations from MongoDB Atlas → **Shop filter/search** → **Product Detail & Cart**.
- *Backup plan:* 2-minute recorded screen video if Wi-Fi drops.

### Slide 4 – Architecture
- **Frontend:** React 19 + Vite 8 + Tailwind CSS v4 (Vercel) & Expo React Native (`BadmintonShop-FE`).
- **Backend:** Express 5 + Mongoose + Socket.io (Render).
- **Database:** MongoDB Atlas (60 seeded products).
- **CI/CD:** GitHub Actions (`npm test`, Playwright E2E, Semgrep SAST) → Auto-deploy.

### Slide 5 – How We Worked with AI Agents
- `CLAUDE.md` rules: never weaken tests, use `tokens.css`, follow security guardrails.
- Automations: `/test-and-fix`, `/pr-description`, read-only `code-reviewer` subagent, Playwright MCP.
- **When AI guessed wrong:** Duplicate React `19.2.7` vs `19.1.0` crash — AI first tried Vite aliases; we used `npm ls` to find the root cause and fixed it via `overrides`.

### Slide 6 – Quality: Tests, Security & Ops
- **Tests:** 23 unit/API/security tests (`Vitest` + `Supertest` + `mongodb-memory-server`) + 1 Playwright E2E test — all green in CI.
- **Security:** Fixed plaintext password logging, NoSQL operator injection, `$regex` injection, pinned GitHub Action SHAs, added SRI hash — 0 blocking Semgrep findings.
- **Ops:** Runbook (`docs/runbook.md`) + Blameless Postmortem (`docs/postmortem-drill.md`).

### Slide 7 – Team & Contributions
- List team members, rotated roles (Dev, QA/Test Lead, Security/DevOps Lead, Product Owner), and key PRs merged.

### Slide 8 – Next Steps
- JWT middleware for full server-side RBAC & resource ownership.
- Payment gateway (VNPay/Stripe) + order email notifications.
- Potential EXE101 startup expansion: AI stringing/tension advisor & local court booking.

---

## Individual Q&A Prep (5-Minute Panel)
1. **Walkthrough:** Open `BadmintonShop-BE/controllers/productController.js` or `BadmintonShop-Web/src/pages/RacketFinderPage.jsx` and trace state → API → MongoDB → UI render.
2. **Why server-side validation?** Client checks can be bypassed with `curl`/Postman; server `typeof === 'string'` prevents NoSQL operator injection (`{ "$ne": null }`).
3. **What did AI get wrong?** On the React hook crash (`useRef` null), AI patched `vitest.config.js` first instead of inspecting `npm ls` for duplicate React copies.
4. **If production returns 500:** Check Render logs (`stdout` error stack trace), verify MongoDB Atlas IP Access List (`0.0.0.0/0`) and `MONGODB_URI`, test `/api/products`, and rollback if needed.
