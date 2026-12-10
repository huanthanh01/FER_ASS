# Lab 04 – Testing with AI Log

## Test Suite Summary
- **Backend API & Unit Tests (`BadmintonShop-BE/tests/`)**: 14 tests (Vitest + Supertest + `mongodb-memory-server`)
  - `products.test.js` (8 tests): pagination metadata, category filtering, case-insensitive search, ascending price sort, 404 on missing product ID, create & delete lifecycle, 404 on update missing ID, 401 on review without `userId`.
  - `auth-cart.test.js` (6 tests): invalid email rejection (400), registration & duplicate username rejection (400), login success & wrong password rejection (400), admin blocked from customer portal (403), add-to-cart populated items, stock overflow rejection (400).
- **Web Client Component Tests (`BadmintonShop-Web/tests/`)**: 6 tests (Vitest + `@testing-library/react` + `jsdom`)
  - `ProductCard.test.jsx` (3 tests): renders metadata/price/fallback rating, returns empty on null product, cart/wishlist buttons stop propagation without navigating.
  - `RacketFinderPage.test.jsx` (3 tests): Next button disabled until selection, exact recommendation after 4 steps, fallback notice when no exact match exists.
- **E2E Test (`e2e/racket-finder.spec.js`)**: 1 end-to-end Playwright flow testing the full Racket Finder quiz against the live test backend and navigation to `/shop` using role-based locators (`getByRole`, `getByText`).
- **CI (`.github/workflows/ci.yml`)**: Runs `npm ci`, `npm run lint --if-present`, `npm test`, installs Chromium, and runs `npm run test:e2e` on every PR and push to `main`.

## Weak-Test Hunt (Found & Fixed)
### Weak Test Example
```js
// WEAK: passes even if the server returns 500 or wrong data
it('checks invalid email registration', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'bad' });
  expect(res.status).toBeDefined();
});
```
### Why It Was Weak
- `expect(res.status).toBeDefined()` passes for **any** HTTP status (including `200` or `500`), so a regression that allows invalid emails or crashes the server would go unnoticed.

### Fixed Version (in `BadmintonShop-BE/tests/auth-cart.test.js`)
```js
it('POST /api/auth/register rejects invalid email format with 400', async () => {
  const res = await request(app).post('/api/auth/register').send({
    fullname: 'Test User',
    email: 'not-an-email',
    username: 'testuser',
    password: 'password123',
  });

  expect(res.status).toBe(400);
  expect(res.body.success).toBe(false);
  expect(res.body.error).toMatch(/email/i);
});
```
- Explicitly asserts HTTP `400`, `success: false`, and an email-related validation error message.
