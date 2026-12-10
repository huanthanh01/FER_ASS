# Blameless Postmortem – Production Deployment Incident

- **Date:** 2026-12-10
- **Severity:** SEV-2 (Frontend production deployment blocked; backend healthy)
- **Status:** Resolved
- **Authors:** Security & DevOps Lead + Engineering Team

---

## 1. Summary
During the initial production deployment of `BadmintonShop-Web` to Vercel, production builds failed repeatedly with `MODULE_NOT_FOUND` for `@rolldown/binding-linux-x64-gnu` and subsequently `UNRESOLVED_IMPORT` on Linux. All issues were diagnosed from build logs, fixed at the root cause, verified via CI, and deployed cleanly.

---

## 2. Timeline (UTC+7)
| Time | Event |
|------|-------|
| 23:31 | GitHub Actions `test` job failed on `ubuntu-latest` with `Cannot find module '@rolldown/binding-linux-x64-gnu'`. |
| 23:33 | Diagnosed npm optional-dependency bug when installing a Windows-generated `package-lock.json` on Linux. Added explicit Linux native bindings install step in `.github/workflows/ci.yml`. |
| 00:03 | First Vercel deployment of `BadmintonShop-Web` hit the same `rolldown` Linux native binding error. |
| 00:13 | Initial `installCommand` in `vercel.json` exceeded Vercel's 256-character schema limit. Extracted logic into `BadmintonShop-Web/scripts/vercel-install.mjs` (`installCommand`: 31 chars). |
| 00:21 | `vite build` ran on Vercel but failed with `[UNRESOLVED_IMPORT] Could not resolve './pages/auth/AuthPage'`. |
| 00:24 | Ran a repo-wide case-sensitivity import scan against `git ls-files`; found 3 Windows-vs-Linux casing mismatches (`App.jsx`, `AuthPage.jsx`, `RegisterForm.jsx`). |
| 00:26 | Fixed all 3 imports, aligned local folder casing (`Auth`), and pushed to `main`. |
| 00:31 | Semgrep CI caught `detect-child-process` and `path-join-resolve-traversal` in `vercel-install.mjs`. Refactored to `execFileSync` with fixed literal paths; CI `test` + `security` both turned green. |

---

## 3. Root Causes
1. **Cross-OS Lockfile Mismatch:** Generating `package-lock.json` on Windows omitted Linux-specific native bindings (`rolldown`, `@tailwindcss/oxide`, `lightningcss`) required by Linux builders (GitHub Actions and Vercel).
2. **Filesystem Case-Sensitivity Difference:** Windows NTFS is case-insensitive, masking `./pages/auth/AuthPage` vs. Git-tracked `pages/Auth/AuthPage.jsx` until compiled on Linux.

---

## 4. What Went Well
- Build logs pinpointed the exact missing module and line number immediately.
- Writing a small automated Node scan against `git ls-files` caught all remaining case mismatches in one pass instead of trial-and-error deploys.
- Semgrep CI immediately flagged unsafe patterns in our new install script before release.

---

## 5. Action Items
| # | Action | Owner | Status |
|---|--------|-------|--------|
| 1 | Maintain `BadmintonShop-Web/scripts/vercel-install.mjs` using `execFileSync` + literal URLs | DevOps Lead | **Done** |
| 2 | Keep GitHub Actions `test` (Linux) and `security` (Semgrep) jobs required on `main` | QA / Security Lead | **Done** |
| 3 | Document cross-OS lockfile and casing pitfalls in `docs/runbook.md` | DevOps Lead | **Done** |
| 4 | Rotate MongoDB Atlas credentials after Demo Day | Security Lead | Planned |
