# Lab 08 – Systematic Bug-Hunt Log

Every bug below followed the 5-step debugging method:
**1. Reproduce → 2. Isolate → 3. Hypothesise → 4. Fix → 5. Regression Test**

---

## Bug 1: Web Component Tests Crashing with `Invalid hook call` (`Cannot read properties of null (reading 'useRef')`)
- **Time spent:** 12 minutes
- **1. Reproduce:** Run `npm test --workspace=BadmintonShop-Web`. All 6 tests in `ProductCard.test.jsx` and `RacketFinderPage.test.jsx` fail immediately on render with `TypeError: Cannot read properties of null (reading 'useRef')`.
- **2. Isolate:** Stack trace showed `MemoryRouter` loading `../node_modules/react/cjs/react.development.js` while `@testing-library/react` loaded `BadmintonShop-Web/node_modules/react-dom/cjs/react-dom-client.development.js`.
- **3. Hypothesise (Agent's First Guess Was Wrong ❌):**
  - *Initial AI hypothesis:* Missing `resolve.dedupe: ['react', 'react-dom']` and `resolve.alias` in `BadmintonShop-Web/vitest.config.js`.
  - *Result:* Adding `dedupe` and `alias` did **not** fix the crash because CJS `require('react-dom/client')` inside `@testing-library/react` bypassed Vite's alias.
  - *Revised hypothesis:* Running `npm ls react react-dom` revealed a stale duplicate `react@19.2.7` / `react-dom@19.2.7` inside `BadmintonShop-Web/node_modules` and `package-lock.json`, while the workspace root had `19.1.0`.
- **4. Fix:** Added `"overrides": { "react": "19.1.0", "react-dom": "19.1.0" }` to root `package.json`, removed the stale nested `react`/`react-dom` copies in `BadmintonShop-Web/node_modules` and `package-lock.json`.
- **5. Regression Test:** `npm test --workspace=BadmintonShop-Web` → **6 / 6 passed** with zero warnings.

---

## Bug 2: NoSQL Operator Injection Accepted by Auth Endpoints
- **Time spent:** 6 minutes
- **1. Reproduce:** Send `POST /api/auth/login` with JSON body `{ "username": { "$ne": null }, "password": "password123" }`.
- **2. Isolate:** `BadmintonShop-BE/controllers/authController.js` (`register`, `login`, `adminLogin`) passed `req.body.username` directly to `User.findOne(...)`.
- **3. Hypothesise:** `express.json()` parses nested objects; without verifying `typeof username === 'string'`, Mongoose interprets `{ $ne: null }` as a query operator.
- **4. Fix:** Added strict primitive type checks (`typeof username !== 'string' || typeof password !== 'string'`) returning `400`.
- **5. Regression Test:** Added `rejects NoSQL operator injection payloads in login and register` in `BadmintonShop-BE/tests/security.test.js` → **PASS**.

---

## Bug 3: Product Search Crashed / Matched Everything on Regex Metacharacters
- **Time spent:** 5 minutes
- **1. Reproduce:** `GET /api/products?search=.*` returned all products; `GET /api/products?search=(` threw a MongoDB regex syntax error (500).
- **2. Isolate:** `BadmintonShop-BE/controllers/productController.js:56` constructed `query.name = { $regex: search, $options: 'i' }`.
- **3. Hypothesise:** Raw user input was interpreted as regex syntax instead of a literal substring.
- **4. Fix:** Escaped regex metacharacters with `search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')`.
- **5. Regression Test:** Added `escapes regex metacharacters in product search to prevent regex injection / ReDoS` in `BadmintonShop-BE/tests/security.test.js` → **PASS**.

---

## Bug 4: Plaintext Passwords Leaked to Server Logs on Login
- **Time spent:** 4 minutes
- **1. Reproduce:** Run `POST /api/auth/login` and inspect stdout — the plaintext password appeared verbatim in `[LOGIN ATTEMPT]`.
- **2. Isolate:** `BadmintonShop-BE/controllers/authController.js:57`.
- **3. Hypothesise:** Leftover debug `console.log` interpolated `${password}`.
- **4. Fix:** Removed `password` from the log statement.
- **5. Regression Test:** Added `does not log plaintext passwords during login attempts` using `vi.spyOn(console, 'log')` in `BadmintonShop-BE/tests/security.test.js` → **PASS**.

---

## Bug 5: Mobile Racket Finder Spec Pills Overflow & Stale Timer
- **Time spent:** 8 minutes
- **1. Reproduce:** Complete the 4-step quiz in `BadmintonShop-FE/app/racket-finder.tsx` on narrow mobile screens (spec pills overflow right edge) or press "Làm lại" during the 1.2s loading timer (results overwrite Step 1).
- **2. Isolate:** `RacketFinder.styles.ts:196` (`specPillsRow`) and `racket-finder.tsx:83` (`setTimeout`).
- **3. Hypothesise:** Missing `flexWrap: 'wrap'` on the pill row and untracked `setTimeout` without cleanup on reset/unmount.
- **4. Fix:** Added `flexWrap: 'wrap'` in `RacketFinder.styles.ts` and tracked/cleared the timer with `useRef` in `racket-finder.tsx`.
- **5. Regression Test:** Verified via TypeScript (`tsc --noEmit`), ESLint (`0 errors`), and Playwright E2E flow on web counterpart.

---

## Summary
- **Bugs resolved:** 5 / 5
- **Average time per bug:** ~7 minutes
- **Key lesson (when AI guessed wrong):** On Bug 1, the AI initially patched `vitest.config.js` aliases instead of checking the actual dependency tree with `npm ls`. Always inspect the real runtime evidence (`npm ls`, stack trace paths) before accepting an agent's first hypothesis.
