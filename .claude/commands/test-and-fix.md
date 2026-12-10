---
description: Run the BadmintonShop test suite, fix failures in source code (never in tests), and repeat up to 3 times
argument-hint: [optional workspace or test file path]
---
Run the test suite for this repository:
- If `$ARGUMENTS` is empty, run `npm test` from the repository root (runs `BadmintonShop-BE` and `BadmintonShop-Web` Vitest suites).
- If `$ARGUMENTS` is provided, run the targeted test file or workspace command (e.g., `npx vitest run $ARGUMENTS`).

If all tests pass, reply with a one-line summary (suite counts + duration) and stop.

If any test fails:
1. Summarise each failure in one line: `<test name> → <root cause>`.
2. Fix the **source code** only (`BadmintonShop-BE/`, `BadmintonShop-Web/src/`, `BadmintonShop-FE/`).
   - **NEVER** modify files under `tests/`, `e2e/`, or `vitest.config.*`.
   - **NEVER** hard-code test inputs or weaken assertions to make a test pass.
   - If you believe a test itself is wrong, **stop immediately** and explain why instead of editing it.
3. Re-run the failing tests. Repeat at most **3 times**.

Finish with:
- A markdown table of `Test | Root Cause | Fix Applied`
- The exact list of modified files
- Any remaining failures you could not resolve within 3 attempts
