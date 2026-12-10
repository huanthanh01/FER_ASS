# Lab 08 – Code Review & Debugging with AI

| | |
|---|---|
| **Session** | 8 / 10 |
| **Time** | 70 minutes in class + team work before Session 9 |
| **Work mode** | Cross-team review (Part A), pairs (Part B) |
| **LOs** | LO8 (code review & debugging), LO3 |
| **You will submit** | Review comparison report (mini research) · bug-hunt notes |

## Learning goals
1. Review someone else's pull request and write **helpful, specific** review comments.
2. Compare human review with AI review on the same code, and back the comparison with data.
3. Build personal heuristics for **when to trust AI review**.
4. Debug systematically with an agent: reproduce → isolate → hypothesise → fix → regression test.

## What makes a good review comment

| ❌ Unhelpful | ✅ Helpful |
|-------------|-----------|
| "This is wrong." | "`deleteItem` doesn't check `ownerId`, so any signed-in user can delete any item (line 42). Suggest checking ownership before the delete and adding a 403 test." |
| "Rename this." | "`data2` doesn't say what it holds. `upcomingEvents` would make the filter on line 18 easier to follow." |
| "LGTM" on a 600-line PR | "This PR mixes a refactor and a feature. Could we split it so each part can be reviewed properly?" |

A good comment is **specific** (it names the line), **explains why**, **suggests a fix** and is **kind**.

---

## Part A – Cross-team review: human vs. AI (40 minutes)

The instructor pairs teams (Team 1 ↔ Team 2, …). Each team gives the other team **one open PR** of 100–400 lines. Prepare one if you need to (for example Feature 5, or the MVP-feedback fixes).

**Step 1 – Human review (20 minutes).** Every reviewer must understand the PRD story behind the PR first.
- Split the files between reviewers. Each reviewer writes comments directly on the PR in GitHub.
- Tag every comment with a category in brackets: `[correctness]`, `[security]`, `[performance]`, `[readability]`, `[tests]`, `[api-design]`, `[ux]`, `[docs]`.
- Record the time spent.

**Step 2 – AI review (10 minutes).** Only *after* the human review is finished, check out the PR locally and run an AI review:
```
Review the changes in this branch compared to main (git diff main...HEAD).
Context: the story is <paste user story + acceptance criteria>.
Give findings as: [category] file:line – problem – why it matters – suggested fix.
Only report issues you are confident about.
```
You can also use your `code-reviewer` subagent from Lab 05, or Claude Code's `/review` command if it's available. Post the AI findings as a single PR comment labelled **"AI review"**.

**Step 3 – Compare (10 minutes).** The PR **author team** judges each comment: *valid or not*, and *severity*. Fill in the table in `docs/review-comparison.md` (use `Templates/Review_Comparison_template.md`).

## Part B – Bug hunt (25 minutes)

The instructor gives you a small app with **5 seeded bugs** (`Instructor/demos/bug-hunt/`) and a list of symptoms. For each bug, follow the method and write it down:

| Step | What you do | Agent's role |
|------|-------------|--------------|
| 1. Reproduce | Get the bug to happen reliably; write the exact steps | Can write a failing test that reproduces it |
| 2. Isolate | Narrow it down to a file or function | Can search the code and add logging |
| 3. Hypothesise | State *why* it happens **before** fixing | Can suggest hypotheses, but **you** choose which to test |
| 4. Fix | Smallest change at the root cause | Implements the fix |
| 5. Regression test | The test from step 1 now passes; the other tests still pass | Runs the suite |

Prompt pattern:
```
Bug: <symptom>. Steps to reproduce: <steps>. Expected: <x>. Actual: <y>.
First write a failing test that reproduces this. Do not fix anything yet.
```
Then:
```
Here is my hypothesis: <...>. Check whether it's correct by reading the code. If yes, fix the root cause.
```

Record: bugs found / 5, time per bug, and **one case where the agent's first guess was wrong**.

## Part C – Heuristics (5 minutes)

As a team, write **3–5 heuristics** for trusting AI review, based on *your data*. For example: *"AI is good at spotting missing null checks; humans are needed for business-rule bugs."* Add them to the report.

---

## Deliverables (before Session 9)
| Item | Evidence |
|------|----------|
| Human + AI review comments on the other team's PR | GitHub PR |
| Review comparison report with table, numbers, examples, heuristics | `docs/review-comparison.md` |
| Bug-hunt notes | `docs/bug-hunt.md`, or in AI Engineering Logs |
| Review comments from the other team addressed | follow-up commits on your PR |

> **RBL note:** the review comparison is a small empirical study. Teams that do it carefully can extend it into a research-based learning (RBL) topic: for example, compare several AI reviewers across several PRs.

## Grading (team increment 0 / 1 / 2)
- **2:** the comparison is based on real data (numbers + examples); comments are specific and categorised; heuristics follow from the data.
- **1:** the report is generic ("AI is fast, humans are smart") or has few examples.
- **0:** missing.

## Exit ticket
Each member writes **1 personal rule** for when they will (or won't) trust an AI review.
