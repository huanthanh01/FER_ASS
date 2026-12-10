# Lab 08 – Code Review Comparison: Human vs. AI

## PR Scope Reviewed
- **Repository:** `BadmintonShop` monorepo (`BadmintonShop-BE`, `BadmintonShop-Web`, `BadmintonShop-FE`)
- **Diff Reviewed:** Racket Finder feature + Auth/Product endpoints & UI polish (~320 lines across 6 files)
- **Tools Compared:**
  - **Human review:** 2 team reviewers (20 minutes total, split by Backend vs. Frontend)
  - **AI review:** `code-reviewer` subagent (`.claude/agents/code-reviewer.md`) + diff prompt (4 minutes total)

---

## 1. Quantitative Comparison

| Metric | Human Review | AI Review | Overlap (Both Found) |
|--------|:------------:|:---------:|:--------------------:|
| Time spent | 20 min | 4 min | — |
| Total comments posted | 7 | 9 | 3 |
| Valid findings (confirmed by author) | 6 (85.7%) | 6 (66.7%) | 3 |
| False positives / low-value nitpicks | 1 (14.3%) | 3 (33.3%) | 0 |
| High-severity issues caught | 2 | 3 | 2 |
| Medium-severity issues caught | 3 | 2 | 1 |
| Low-severity / readability issues | 1 | 1 | 0 |

---

## 2. Specific Findings Breakdown

### Caught by Both Human & AI
1. **`[security]` `BadmintonShop-BE/controllers/authController.js:57`** – Plaintext `password` was printed inside `console.log` on every login attempt.
   - *Why it matters:* Exposes user credentials in server/CI logs.
   - *Fix:* Log only `username`, never `password`. *(Valid – HIGH)*
2. **`[ux]` `BadmintonShop-FE/components/styles/shop/RacketFinder.styles.ts:196`** – `specPillsRow` had `flexDirection: 'row'` without `flexWrap: 'wrap'`.
   - *Why it matters:* Long racket spec labels (`4U (Avg. 83g)`, `Extra Stiff`, `Even Balance`) overflowed horizontally off mobile cards.
   - *Fix:* Add `flexWrap: 'wrap'`. *(Valid – MED)*
3. **`[correctness]` `BadmintonShop-FE/app/racket-finder.tsx:83`** – `setTimeout` in `calculateRecommendations` was not cleared on reset or unmount.
   - *Why it matters:* Clicking "Làm lại" or navigating back within 1.2s caused stale results to overwrite state.
   - *Fix:* Track timeout via `useRef` and clear on reset/unmount. *(Valid – HIGH)*

### Caught Only by AI Review
4. **`[security]` `BadmintonShop-BE/controllers/authController.js:56`** – Missing `typeof === 'string'` check on `username`/`password` before `User.findOne(...)` allowed MongoDB NoSQL operator injection (`{ "$ne": null }`). *(Valid – HIGH)*
5. **`[security]` `BadmintonShop-BE/controllers/productController.js:56`** – Unescaped `search` string passed to `$regex` allowed regex injection / ReDoS (`.*`, `(`). *(Valid – MED)*
6. **`[correctness]` `BadmintonShop-FE/app/racket-finder.tsx:2`** – `SafeAreaView` imported from `react-native` instead of `react-native-safe-area-context` (deprecated in RN 0.81 and breaks Android status-bar inset). *(Valid – LOW/MED)*

### Caught Only by Human Review
7. **`[ux]` `BadmintonShop-FE/app/racket-finder.tsx:293`** – Vietnamese copy had a duplicate word (`"trợ lực lực"` → `"trợ lực"`). *(Valid – LOW)*
8. **`[correctness]` `BadmintonShop-FE/app/racket-finder.tsx:128`** – Business rule edge case: when a user selected a brand that had 0 rackets in the DB, the fallback returned an empty list instead of falling back to all rackets. *(Valid – MED)*
9. **`[tests]` `BadmintonShop-BE/tests/auth-cart.test.js`** – Human reviewer noticed no test existed for admin accounts attempting to log in via the customer shop portal (403 rule). *(Valid – MED)*

### AI False Positives (Rejected by Author)
- **FP 1:** AI flagged `BadmintonShop-BE/routes/products.js:14` (`fs.mkdirSync` on startup) as a blocking I/O bottleneck — *Rejected:* runs once at module load, not per request.
- **FP 2:** AI flagged `BadmintonShop-Web/src/pages/ShopPage.jsx:116` missing `updateFilters` in `useEffect` dependency array — *Rejected:* adding it without memoizing `searchParams` causes an infinite re-fetch loop; current debounce only reacts to `searchInput` and `currentSearch`.
- **FP 3:** AI suggested adding rate limiting directly inside `productController.js` — *Rejected:* out of scope for the PR and belongs in Express middleware, not individual controllers.

---

## 3. Team Heuristics for Trusting AI Review (Backed by Our Data)

1. **Trust AI first for mechanical security & API misuse patterns:** AI caught 100% of our injection/sanitization bugs (NoSQL operator injection, unescaped `$regex`, plaintext password logging) in 4 minutes — 5x faster than humans.
2. **Always keep humans for business rules, fallback UX, and domain copy:** Humans caught the brand-fallback business logic bug, Vietnamese copy typo, and missing domain-specific 403 test that AI missed completely.
3. **Never auto-apply AI suggestions without verifying runtime context:** 1 in 3 AI comments (33.3%) were false positives or architectural nitpicks (e.g., `useEffect` dependency warning that would have caused an infinite loop).
4. **Use a read-only reviewer subagent (`code-reviewer`) before human review:** Running AI review first clears mechanical bugs cheaply so human reviewers can spend their 20 minutes on architecture, user stories, and edge cases.

---

## 4. Exit Ticket (Personal Rules)
- **Rule:** *"I trust AI review to flag input-validation, injection, and lifecycle cleanup issues quickly, but I never accept a suggested refactor or dependency-array change without checking the business rule and running the test suite myself."*
