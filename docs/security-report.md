# Lab 07 – Security Audit & Remediation Report

## 1. Triage Table

| Source | Finding | File:line | Real issue? | Severity | Decision |
|--------|---------|-----------|-------------|----------|----------|
| AI Review / Code Scan | Plaintext password printed in `console.log` on every login attempt | `BadmintonShop-BE/controllers/authController.js:57` | Yes | High | **Fixed now** — removed password from log output |
| AI Review | NoSQL operator injection (`$ne`, `$gt`) when `username`/`email`/`password` are JSON objects instead of strings | `BadmintonShop-BE/controllers/authController.js:8,56,103` | Yes | High | **Fixed now** — strict `typeof === 'string'` validation |
| AI Review | Unescaped user input passed to MongoDB `$regex` (Regex Injection / ReDoS) | `BadmintonShop-BE/controllers/productController.js:56` | Yes | Medium | **Fixed now** — escaped all regex metacharacters |
| AI Review | Missing server-side JWT/session ownership check on `/api/auth/profile/:id` and `/api/orders/user/:userId` | `BadmintonShop-BE/routes/auth.js:13`, `routes/orders.js` | Yes | High | **Later (Next sprint)** — requires introducing JWT middleware across FE/Web/BE without breaking current MVP clients |
| `npm audit` | `@xmldom/xmldom` high-severity XML parser advisories | `node_modules/@xmldom/xmldom` (via Expo `plist` build tool) | False positive (runtime) | Low (dev/build only) | **Ignore for runtime** — transitive dependency used only during local Expo native build configuration, never parses untrusted user XML at runtime |
| `npm audit` | `axios <= 1.19.0` advisories (ReDoS / prototype pollution in `fromDataURI` & proxy redirect) | `node_modules/axios` | Partial | Medium | **Later** — app only calls fixed internal API URLs (no user-controlled redirect URLs or `data:` URIs); upgrade `axios` in next dependency bump |
| Semgrep | Mutable GitHub Action tags (`actions/checkout@v4`, `actions/setup-node@v4`) | `.github/workflows/ci.yml:12,13,28` | Yes | Medium | **Fixed now** — pinned both actions to full 40-char commit SHAs |
| Semgrep | Missing Subresource Integrity (`integrity`) attribute on external CDN stylesheet | `BadmintonShop-Web/index.html:7` | Yes | Medium | **Fixed now** — added `sha384` SRI hash and `crossorigin="anonymous"` |
| Semgrep | `express-check-csurf-middleware-usage` on Express app | `BadmintonShop-BE/index.js:9` | False positive | Low | **Ignore (excluded in CI)** — backend is a stateless JSON REST API without cookie-based session auth, so CSRF middleware does not apply |
| Semgrep | `using-http-server` on Node HTTP server | `BadmintonShop-BE/index.js:15` | False positive | Low | **Ignore (excluded in CI)** — TLS/HTTPS termination is handled by the hosting reverse proxy (Render) in production |

---

## 2. Five Mandatory Security Checks

1. **IDOR (Can user A edit/delete user B's data by changing an ID?):** Currently endpoints accept `:id` / `userId` directly without a signed JWT token. Documented in triage as a high-priority follow-up for introducing JWT auth middleware.
2. **Password Hashing:** Verified — `bcryptjs` with `genSalt(10)` is used in `register`, `changePassword`, `resetPassword`, and `googleLogin` (`BadmintonShop-BE/controllers/authController.js`). Plaintext passwords are never stored in MongoDB.
3. **Secrets in Code or Git History:** Verified — `MONGODB_URI` is loaded from `.env` (which is gitignored). No JWT/DB secrets are hardcoded in `BadmintonShop-BE`.
4. **XSS (`dangerouslySetInnerHTML` / `innerHTML` / `eval`):** Scanned `BadmintonShop-Web/src` and `BadmintonShop-FE/app` — **0 occurrences** found.
5. **Stack Traces Returned to Client:** Checked all controllers in `BadmintonShop-BE/controllers/` — errors return generic JSON messages (`{ success: false, error: '...' }`), never `err.stack`.

---

## 3. Fixes Applied (Before → After)

### Fix 1: Remove Plaintext Password Logging (`HIGH`)
- **Risk:** Anyone with access to server logs, terminal history, or log aggregators could harvest plaintext user passwords.
- **Before (`BadmintonShop-BE/controllers/authController.js:57`):**
  ```js
  console.log(`[LOGIN ATTEMPT] username: '${username}', password: '${password}'`);
  ```
- **After:**
  ```js
  console.log(`[LOGIN ATTEMPT] username: '${username}'`);
  ```
- **Why it works & verification:** Passwords are no longer interpolated into stdout logs. Verified by `does not log plaintext passwords during login attempts` in `BadmintonShop-BE/tests/security.test.js`.

### Fix 2: Block NoSQL Operator Injection in Auth Endpoints (`HIGH`)
- **Risk:** Express `express.json()` parses nested JSON objects. Sending `{"username": {"$ne": null}, "password": "..."}` injects MongoDB operators into `User.findOne(...)`, potentially matching unintended accounts or causing unexpected query behavior.
- **Before (`BadmintonShop-BE/controllers/authController.js`):**
  ```js
  const { username, password } = req.body;
  const user = await User.findOne({ $or: [{ username: username }, { email: username }] });
  ```
- **After:**
  ```js
  const { username, password } = req.body;
  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json({ success: false, error: 'Invalid username or password' });
  }
  ```
- **Why it works & verification:** Enforcing primitive `string` types before constructing Mongoose queries prevents object-based query operators (`$ne`, `$gt`, `$regex`) from reaching MongoDB. Verified by `rejects NoSQL operator injection payloads in login and register` in `BadmintonShop-BE/tests/security.test.js`.

### Fix 3: Escape Regex Metacharacters in Product Search (`MEDIUM`)
- **Risk:** Passing unescaped user input directly to `{ $regex: search }` allows attackers to inject wildcards (`.*`), break queries with invalid regex syntax (`(`), or trigger Regular Expression Denial of Service (ReDoS).
- **Before (`BadmintonShop-BE/controllers/productController.js:56`):**
  ```js
  if (search) {
    query.name = { $regex: search, $options: 'i' };
  }
  ```
- **After:**
  ```js
  if (search && typeof search === 'string') {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    query.name = { $regex: escapedSearch, $options: 'i' };
  }
  ```
- **Why it works & verification:** All regex special characters are escaped as literals, so normal substring search works identically while `.*` and `(` cannot alter query behavior or throw regex errors. Verified by `escapes regex metacharacters in product search to prevent regex injection / ReDoS` in `BadmintonShop-BE/tests/security.test.js`.

---

## 4. Exit Ticket (1-Minute Pitch: Most Dangerous Finding)
- **Finding:** Plaintext password logging + NoSQL operator injection in `authController.js`.
- **Exploit:** An attacker reading shared/CI server logs could steal user passwords in clear text, or send `{"username": {"$ne": null}}` to inject MongoDB query operators during authentication.
- **Fix:** Removed password interpolation from server logs, enforced strict `string` type checks on auth inputs before querying MongoDB, added automated regression tests in `BadmintonShop-BE/tests/security.test.js`, and enabled Semgrep + `npm audit` in GitHub Actions CI.
