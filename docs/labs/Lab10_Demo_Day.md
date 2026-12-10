# Session 10 – Demo Day

| | |
|---|---|
| **Session** | 10 / 10 |
| **Time** | 100 minutes of demos + 20 minutes of retrospective |
| **Work mode** | Team presentation + individual Q&A |
| **LOs** | LO10 (product communication & reflection), all LOs |
| **You will submit** | **M4:** final product, final report, AI Engineering Logs (with final reflection), peer evaluation |

## Format
Each team gets **12 minutes**:
| Part | Time | Content |
|------|------|---------|
| Demo | 7 min | problem → live demo of the main flow → how you built it with agents → quality (tests, security, ops) → what's next |
| Q&A | 5 min | the panel asks **each member at least one question** about code or decisions they own |

## Suggested slide structure (max 8 slides)
1. **Problem & user** – who, what pain, evidence.
2. **Solution** – one screenshot + a one-sentence value proposition.
3. **Live demo** – switch to the browser (the public URL, not localhost).
4. **Architecture** – a simple diagram: frontend, backend, DB, external APIs.
5. **How we worked with agents** – CLAUDE.md, plan mode, automations, one thing that went wrong and how you caught it.
6. **Quality** – number of tests, CI, security findings fixed, incident drill lesson.
7. **Team** – who did what: roles, main PRs.
8. **Next steps** – what you'd build next; EXE101 potential.

## Individual Q&A – example questions
Be ready to answer questions like these about **your own** code:
- "Open the file for the feature you built. Walk us through what happens when the user clicks *Save*."
- "Why is this check done on the server and not only on the client?"
- "Show us a PR you reviewed. What did you ask the author to change?"
- "What did the agent get wrong in your feature, and how did you notice?"
- "If this endpoint suddenly returned 500 in production, what would you check first?"

> Code you cannot explain is treated as not your own work (see *AI-use & academic integrity* in the syllabus).

## Checklist – the day before
- [ ] Production URL works on a phone; open it 10 minutes before your slot (free tiers sleep)
- [ ] Demo data prepared (realistic, no real personal data)
- [ ] Backup: a 2-minute screen recording of the main flow in case the network fails
- [ ] Slides exported to PDF in `docs/demo-day.pdf`
- [ ] Final report in `docs/final-report.md` (`Templates/Final_Report_template.md`)
- [ ] Every member's AI Engineering Log has a **final reflection**
- [ ] README: URLs, setup, team roles, links to all docs
- [ ] Tag the release: `git tag v1.0 && git push --tags`

## Retrospective (last 20 minutes)
Whole-class discussion:
1. How will the software engineer's job change in the next 3–5 years? Which skills from this course will matter most?
2. What surprised you most about working with coding agents?
3. What should we keep, change or remove in this course?

Then complete the **peer evaluation form** (individual and confidential): rate each teammate's contribution, and justify any rating below "as expected".

## Deliverables – M4 (end of Session 10)
| Item | Where |
|------|-------|
| Final product (tagged `v1.0`) | GitHub + public URL |
| Final report (≤ 6 pages) | `docs/final-report.md` |
| Demo Day slides | `docs/demo-day.pdf` |
| AI Engineering Logs incl. final reflection | `logs/<name>.md` |
| Peer evaluation | LMS form |

## Grading
- **Final product & Demo Day (team, 25%)** – scored with the *Final Rubric* sheet in the syllabus (100 points: product value, spec, code quality & workflow, testing & CI, security, deployment & ops, automations, demo & communication).
- **Individual Q&A & contribution (individual, 15%)** – quality of answers about your own code + Git evidence (commits, PRs, reviews) + peer evaluation.
- **AI Engineering Log (individual, 15%)** – consistency of entries across the course + depth of the final reflection.
