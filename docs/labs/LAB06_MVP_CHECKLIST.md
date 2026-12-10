# Lab 06 – Rapid UI, Accessibility Audit & MVP Checkpoint

## 1. Mini Design System (`BadmintonShop-Web/src/styles/tokens.css`)
- **Primary colour:** `--token-primary` (`#84cc16` Light / `#f97316` Dark)
- **Accent colour:** `--token-accent` (`#f97316` Light / `#facc15` Dark)
- **Neutral greys:** `--token-neutral-50`, `--token-neutral-200`, `--token-neutral-600`, `--token-neutral-900`
- **Typography:** 2 headings (`--token-font-h1: 2rem`, `--token-font-h2: 1.375rem`) + 1 body (`--token-font-body: 0.9375rem`)
- **Spacing scale:** `--token-space-1` (0.25rem) → `--token-space-8` (2rem)
- **Rule added to `CLAUDE.md`:** Use only the tokens in `BadmintonShop-Web/src/styles/tokens.css` for colours and spacing when adding new UI.

---

## 2. Accessibility Audit & Top 5 Fixes Applied (Non-Breaking)
| # | File | Issue Found | Fix Applied |
|---|------|-------------|-------------|
| 1 | `BadmintonShop-Web/src/pages/ShopPage.jsx` | Search `<input>` and icon-only submit `<button>` lacked accessible labels | Added `role="search"`, `aria-label="Search products"`, and `aria-label="Submit search"` |
| 2 | `BadmintonShop-Web/src/pages/ShopPage.jsx` | Nested `<main className="shop-content">` inside `Layout`'s `<main>` landmark | Replaced inner `<main>` with `<section className="shop-content" aria-label="Product catalog">` |
| 3 | `BadmintonShop-Web/src/components/ProductCard.jsx` | Wishlist & Add-to-Cart icon buttons only used `title` (no `aria-label` or `type="button"`) | Added `type="button"` and descriptive `aria-label` per product |
| 4 | `BadmintonShop-Web/src/components/FloatingThemeToggle.jsx` | Theme toggle button lacked `aria-label` and keyboard `Enter`/`Space` activation | Added `type="button"`, dynamic `aria-label`, and `onKeyDown` handler |
| 5 | `BadmintonShop-Web/src/styles/tokens.css` | Missing consistent keyboard focus indicator across interactive controls | Added global `:focus-visible` outline using `var(--token-primary)` |

---

## 3. Responsive & Accessibility PR Checklist
- [x] Works cleanly at 375px viewport width (iPhone SE in DevTools)
- [x] All buttons/inputs reachable with `Tab` and display visible `:focus-visible` ring
- [x] Search, sort, wishlist, cart, and theme controls have accessible labels (`label` / `aria-label`)
- [x] Product images include descriptive `alt={product.name}`
- [x] Unit, API, and Playwright E2E tests (`npm test` & `npm run test:e2e`) pass after UI updates

---

## 4. Prompts for Part A (Exploring 2 UI Options in v0 / Bolt / Lovable)
**Option 1 (Card Grid + Top Filter Bar):**
> Design the "Racket Finder & Shop" screen for BadmintonShop, a web app for Vietnamese badminton players. Users need to: take a 4-step racket recommendation quiz, filter products by category/price, and add rackets to cart. Data shown: product name, brand (Yonex/Victor/Li-Ning), price, weight (3U/4U), stiffness, balance point, with realistic Vietnamese sample data. Style: clean, mobile-first card grid with a top filter bar, plenty of whitespace, orange accent. Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.

**Option 2 (Sidebar Filter + Compact Comparison List):**
> Design an alternative "Racket Finder & Shop" screen for BadmintonShop using a left collapsible filter sidebar and a compact comparison list view showing racket specs side-by-side (weight, stiffness, balance, price). Same actions and realistic Vietnamese sample data. Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.

---

## 5. 3-Minute MVP Live Demo Script
1. **User & Problem (1 sentence):** Amateur badminton players struggle to choose a racket matching their playing style, wrist strength, and budget, and want a fast way to buy online.
2. **Live Main Flow (2.5 minutes):**
   - Open `http://localhost:5173/racket-finder`, complete the 4-step quiz, and show real recommendations loaded from MongoDB via `/api/products`.
   - Click into `/shop`, filter by category / search, open a product detail page, and add to cart.
3. **What's Next (1 sentence):** Capture MVP feedback as GitHub issues (`mvp-feedback`), harden security in Lab 07, and prepare deployment in Lab 09.

---

## 6. Exit Ticket (Reference Answer)
- **What an app generator does better than a coding agent:** Quickly generating visually polished, cohesive layouts and exploring multiple distinct UI concepts (cards vs. list, spacing, visual hierarchy) in minutes from a single prompt.
- **What an app generator does worse than a coding agent:** Integrating with an existing codebase's real backend APIs, authentication, state management, and test suite without breaking conventions or duplicating code.
