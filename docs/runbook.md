# Operations Runbook – BadmintonShop

## 1. Architecture Overview
- **Frontend (`BadmintonShop-Web`):** React 19 + Vite 8 + Tailwind CSS v4 deployed on **Vercel** (`Root Directory: BadmintonShop-Web`).
- **Backend (`BadmintonShop-BE`):** Node.js + Express 5 + Mongoose + Socket.io deployed on **Render** (`Root Directory: BadmintonShop-BE`).
- **Database:** **MongoDB Atlas** (Free M0 cluster, database `badmintonshop`).
- **Mobile (`BadmintonShop-FE`):** Expo React Native app connecting to the same REST API.

---

## 2. Environment Variables

### Backend (`BadmintonShop-BE`)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `PORT` | No (default `5000`) | HTTP listen port (auto-set by Render) | `5000` |
| `MONGODB_URI` | **Yes** | MongoDB Atlas connection string | `mongodb+srv://<user>:<pass>@cluster0.xxx.mongodb.net/badmintonshop?retryWrites=true&w=majority` |
| `FRONTEND_URL` | Recommended | Allowed frontend origin for CORS | `https://fer-ass.vercel.app` |

### Frontend (`BadmintonShop-Web`)
| Variable | Required | Description | Example |
|----------|----------|-------------|---------|
| `VITE_API_URL` | **Yes** | Public backend API base URL (must end with `/api`) | `https://badmintonshop-be.onrender.com/api` |

> Never commit real `.env` files or database passwords. See `BadmintonShop-BE/.env.example` and `BadmintonShop-Web/.env.example`.

---

## 3. Running Locally & Testing
```bash
# Install all workspace dependencies
npm install

# Run Backend + Web dev servers
npm run web

# Run all unit, API & security tests (uses isolated in-memory MongoDB)
npm test

# Run Playwright E2E test suite
npm run test:e2e
```

---

## 4. Deployment Procedure
1. **Database:** Ensure MongoDB Atlas **Network Access → IP Access List** includes `0.0.0.0/0` so Render can connect. Seed initial products from `BadmintonShop-BE/badmintonshop.products.json` if the collection is empty.
2. **Backend (Render):**
   - Root Directory: `BadmintonShop-BE`
   - Build Command: `npm install`
   - Start Command: `node index.js`
   - Verify live: `GET https://<render-domain>/api/products` returns `{"success": true, "products": [...]}`.
3. **Frontend (Vercel):**
   - Root Directory: `BadmintonShop-Web`
   - Framework Preset: `Vite` (`vercel.json` runs `node scripts/vercel-install.mjs` and configures SPA rewrites).
   - Set `VITE_API_URL` to `https://<render-domain>/api` and deploy `main`.

---

## 5. Rollback Procedure
- **Vercel (Frontend):** Go to **Deployments** → find the last known-good `Ready` deployment → click `...` → **Instant Rollback**.
- **Render (Backend):** Go to **Events / Deploys** → select the previous healthy deploy → click **Rollback to this deploy**.
- **Git:** `git revert <bad-commit-sha>` and push to `main` so CI verifies the revert before auto-deploying.

---

## 6. Known Issues & Troubleshooting
| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| First API request takes 30–60s | Render Free Tier spins down after 15 min idle | Open the app 5–10 minutes before demos |
| `Cannot find module '@rolldown/binding-linux-x64-gnu'` on Linux/Vercel | Lockfile generated on Windows lacks Linux optional bindings | Handled automatically by `BadmintonShop-Web/scripts/vercel-install.mjs` and `.github/workflows/ci.yml` |
| `UNRESOLVED_IMPORT` on Vercel only | Case mismatch between Windows (case-insensitive) and Linux (case-sensitive) | Ensure folder/import casing matches Git (`Auth/` vs `auth/`) |
| Backend returns `products: []` | Empty Atlas database | Seed `BadmintonShop-BE/badmintonshop.products.json` into `badmintonshop.products` |
