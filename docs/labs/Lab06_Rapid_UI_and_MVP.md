# Lab 06 – Rapid UI with AI + MVP Checkpoint

| | |
|---|---|
| **Session** | 6 / 10 |
| **Time** | 65 minutes lab + 40 minutes MVP checkpoint |
| **Work mode** | Team |
| **LOs** | LO6 (rapid AI-native UI), LO2 |
| **You will submit** | **M2 – MVP:** main user flow works end-to-end in the UI; feedback captured as GitHub issues |

## Learning goals
1. Use an AI app generator to explore **several UI options quickly**.
2. Integrate the chosen design into **your existing codebase** with the coding agent, without replacing your backend.
3. Define a mini **design system** so the UI stays consistent.
4. Check responsiveness and basic accessibility.
5. Present an MVP in 5 minutes and turn the feedback into actionable issues.

## Before class
- Sign in to **one** app generator with your GitHub account, free tier only: **v0** (v0.app), **Bolt** (bolt.new) or **Lovable** (lovable.dev).
- Your main user flow must already work through the API, even if the UI is ugly.

---

## Part A – Explore 2 UI options (20 minutes)

Pick your **key screen**, the one users see most. In the app generator, write a design prompt:

```
Design the "<screen name>" screen for <product>, a web app for <users>.
Users need to: <3 main actions>.
Data shown: <fields, with realistic Vietnamese sample data>.
Style: <e.g. clean, friendly, mobile-first, lots of white space, one accent colour>.
Use React + TypeScript + Tailwind. Components only, no backend, mock data in a separate file.
```

Generate **2 clearly different options**, for example a list vs. cards, or a sidebar vs. tabs. Take screenshots of both.
As a team, vote on the option, or combine parts of both, using the PRD's user and main flow as criteria, not "looks cooler".

## Part B – Integrate into your codebase (30 minutes)

Do **not** replace your project with the generated one. Instead:

1. Export or copy only the generated **components** into `client/src/components/generated/` on the branch `feat/ui-<screen>`.
2. Ask Claude Code:
   ```
   The components in client/src/components/generated/ were produced by an app generator
   using mock data. Integrate them into our app:
   - Replace mock data with calls to our real API (see server/src/routes).
   - Keep our existing state management and routing.
   - Remove anything we don't use. Match the conventions in CLAUDE.md.
   - If Tailwind is not set up yet, set it up.
   Show me a plan first. Do not change server code.
   ```
3. Create a mini design system in `client/src/styles/tokens.css` (or the Tailwind theme): 1 primary colour, 1 accent, neutral greys, 2 font sizes for headings and 1 for body, and a spacing scale. Add to CLAUDE.md: *"Use only the tokens in styles/tokens.css for colours and spacing."*
4. Run the E2E test from Lab 04. Did the new UI break it? Fix the locators if needed.

## Part C – Responsive + accessibility check (15 minutes)

| Check | How |
|-------|-----|
| Works at 375 px wide | DevTools → device toolbar → iPhone SE |
| All buttons/inputs reachable with `Tab`, visible focus | keyboard only |
| Every input has a label | inspect, or ask the agent to audit |
| Text contrast | DevTools Lighthouse → Accessibility score ≥ 90 |
| Images have alt text | inspect |

Ask the agent: *"Audit client/src for accessibility issues (labels, roles, contrast, keyboard). List them, then fix the top 5."* Verify the fixes yourself.

---

## MVP Checkpoint (40 minutes, whole class)

Each team gets **5 minutes**: 3 minutes of live demo of the main flow on a real browser + 2 minutes of feedback.

**Demo script**
1. The user and the problem (1 sentence).
2. The main flow, live, from start to finish.
3. What's next (1 sentence).

**Feedback** – another team and the instructor fill in a quick form: *What worked? What was confusing? One must-fix.*
After class, the Product owner turns every piece of feedback into a **GitHub issue** with the label `mvp-feedback`.

## Role rotation
After this session, **rotate roles** within the team so everyone experiences another responsibility. Record the new roles in `README.md`.

## Deliverables – M2
| Item | Evidence |
|------|----------|
| Main flow works end-to-end in the UI (real API, real DB) | live demo |
| New UI integrated, design tokens in place | PR `feat/ui-…` merged |
| Responsive + accessibility check done | checklist in the PR description |
| MVP feedback as issues | GitHub issues labelled `mvp-feedback` |

## Grading – MVP checkpoint (10% of the course grade)
| Criterion | Points |
|-----------|--------|
| Main flow works live without crashing | 4 |
| UI integrated with the real backend (not mock data) | 2 |
| Responsive + accessibility checklist | 2 |
| Clear 3-minute demo; feedback captured as issues | 2 |
| **Total** | **10** |

## Exit ticket
One thing the app generator did **better** than your coding agent, and one thing it did **worse**.
