# Lab 04 – Testing with AI

| | |
|---|---|
| **Session** | 4 / 10 |
| **Time** | 70 minutes in class + team work before Session 5 |
| **Work mode** | Team; the QA/Test lead coordinates |
| **LOs** | LO4 (AI-assisted testing), LO3 |
| **You will submit** | CI green on `main` · ≥ 10 meaningful tests including 1 E2E · Feature 3 merged **test-first** |

## Learning goals
1. Write **failing tests first** and let the agent implement code to pass them (TDD with an agent).
2. Add unit tests (Vitest), API tests (Supertest) and one end-to-end test (Playwright).
3. Detect **weak or wrong tests** written by an agent.
4. Run all tests automatically on every pull request with GitHub Actions.

## Why this matters
An agent can make tests pass by weakening the test, or by hard-coding the expected value. Your job is to make sure the tests describe the **real required behaviour**.

---

## Part A – Test setup (15 minutes)

On a branch `chore/test-setup`, ask the agent:
```
Set up testing for this repo, following CLAUDE.md:
- server: Vitest + Supertest. Export the Express app from server/src/app.ts
  (without calling listen) so tests can import it. Use a separate SQLite test database.
- client: Vitest + @testing-library/react + jsdom.
- root: Playwright for E2E in /e2e, starting both dev servers automatically.
- npm scripts: "test" (unit + API), "test:e2e" (Playwright).
Show me the plan first.
```
Check that `npm test` runs, even with 0 tests, and that `npm run test:e2e` can start the app. Update the commands in `CLAUDE.md`.

## Part B – Test-first feature (30 minutes)

Pick the next Must story, **Feature 3**. Work on the branch `feat/us-03-<name>`.

1. **You write the tests first, not the agent.** For each acceptance criterion, write one test. The code doesn't exist yet, so the tests will fail. Example for an API:
   ```ts
   // server/tests/events.test.ts
   import request from "supertest";
   import { describe, it, expect } from "vitest";
   import { app } from "../src/app";

   describe("POST /api/events", () => {
     it("returns 400 when title is empty", async () => {
       const res = await request(app).post("/api/events").send({ title: "" });
       expect(res.status).toBe(400);
       expect(res.body.error).toMatch(/title/i);
     });

     it("creates an event and returns it with an id", async () => {
       const res = await request(app).post("/api/events").send({ title: "Club meeting", date: "2026-10-01" });
       expect(res.status).toBe(201);
       expect(res.body).toMatchObject({ id: expect.any(Number), title: "Club meeting" });
     });
   });
   ```
2. Run `npm test` and confirm the tests are **red**. Commit: `test: US-03 acceptance tests (failing)`.
3. Now ask the agent:
   ```
   Implement US-03 so that the tests in server/tests/<file>.test.ts pass.
   You must NOT modify the test files. If you think a test is wrong, stop and tell me why.
   ```
4. Run the tests again. When they are **green**, read the diff. Did the agent special-case the test data, for example `if (title === "Club meeting")`? Reject that.

## Part C – Grow the suite + one E2E (15 minutes)

1. Ask the agent to propose **extra test cases** for existing features (edge cases, errors, permissions). Keep only the meaningful ones.
2. Write one Playwright test for your **main user flow**, for example: open app → create item → see it in the list → delete it.
   ```
   Write one Playwright E2E test in /e2e for this flow: <describe flow>.
   Use role-based locators (getByRole, getByLabel), not CSS classes.
   ```
3. Run it: `npm run test:e2e`. Watch it with `npx playwright test --ui` if you like.

### Weak-test hunt (must do)
Find **one weak test** in your suite and fix it. Typical signs:

| Weak test | Why it's weak |
|-----------|---------------|
| `expect(res.status).toBeDefined()` | passes for any status, including 500 |
| Test only checks the happy path | misses the acceptance criteria about errors |
| Mocks the function under test | tests the mock, not the code |
| Expected value copied from the current output | locks in bugs |
| `it.skip` / commented-out asserts | not testing anything |

## Part D – Continuous Integration (10 minutes)

Create `.github/workflows/ci.yml`:

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: lts/*
          cache: npm
      - run: npm ci
      - run: npm run lint --if-present
      - run: npm test
      - run: npx playwright install --with-deps chromium
      - run: npm run test:e2e
```

Then, in GitHub → *Settings → Branches*, make the **CI check required** before merging into `main`.

> Check the official GitHub Actions docs for the latest major versions of `actions/checkout` and `actions/setup-node`.

---

## Deliverables (before Session 5)
| Item | Evidence |
|------|----------|
| CI running on every PR and green on `main` | Actions tab, required status check |
| ≥ 10 meaningful tests (unit + API) + 1 E2E | test files in the repo |
| Feature 3 built test-first | commit history shows the failing tests **before** the implementation |
| Weak test found and fixed | described in the PR or in someone's AI Engineering Log |

## Grading (team increment 0 / 1 / 2)
- **2:** all of the above; the tests check real behaviour, including errors.
- **1:** CI runs but is not required, or there are fewer than 10 tests, or no E2E.
- **0:** no CI or no tests.

## Common problems
| Problem | Fix |
|---------|-----|
| Tests touch the dev database | Use a separate `DATABASE_URL` for tests and reset it before each test file |
| Playwright can't find the app in CI | Configure `webServer` in `playwright.config.ts` to start the servers |
| Agent edits the tests to make them pass | Say so explicitly in the prompt and add the rule to CLAUDE.md: "Never change tests to make them pass without asking." |

## Exit ticket
Quiz on the LMS: match 4 bugs to the test type (unit / API / E2E) that would catch each one first.
