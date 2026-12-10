# Lab 09 – Ship It: Deploy & Operate

| | |
|---|---|
| **Session** | 9 / 10 |
| **Time** | 70 minutes in class + team work before Session 10 |
| **Work mode** | Team; the Security & DevOps lead coordinates |
| **LOs** | LO9 (deploy & operate) |
| **You will submit** | **M3 – Release candidate:** public URL · runbook · postmortem of the incident drill · Demo Day slides ready |

## Learning goals
1. Separate configuration from code with **environment variables**.
2. Deploy the frontend and backend to free-tier hosting with a managed PostgreSQL database.
3. Add **structured logging** and a `/health` endpoint.
4. Diagnose a production incident from logs, with an agent's help, and write a blameless postmortem.

## Target architecture

```
Browser ──► Frontend (Vercel, static React build)
               │  VITE_API_URL
               ▼
            Backend (Render web service, Node/Express)  ──►  PostgreSQL (Neon or Supabase, free tier)
               │  logs (stdout, JSON)                          DATABASE_URL
               ▼
            Render log viewer
```

Alternatives are fine if they're free and approved by the instructor, for example a backend on Railway, or everything on Render.

---

## Part A – Prepare for production (15 minutes)

On a branch `ops/deploy`:

1. **Switch the database to PostgreSQL.** Create a free Neon or Supabase project and copy the connection string. Then ask the agent:
   ```
   Switch Prisma from SQLite to PostgreSQL using DATABASE_URL from the environment.
   Keep SQLite for tests if that's simpler, or use a separate test DB. Create a migration.
   Do not print or commit the connection string.
   ```
2. **Environment variables.** List every config value in `.env.example` with a dummy value. The server must **fail fast** with a clear message if a required variable is missing.
3. **Health check.** Add `GET /health` that returns `{ "status": "ok", "db": "ok" }` after running a trivial DB query, or 503 if the DB is unreachable.
4. **Structured logging.** Use `pino` (or similar) to log one JSON line per request: method, path, status, duration in ms, and a request id. Log errors with a stack trace **on the server only**. The client gets `{ "error": "Internal error", "requestId": "..." }`.
5. **CORS.** Allow only your frontend's URL.

## Part B – Deploy (25 minutes)

1. **Backend on Render:** New → Web Service → connect the repo → set the root directory, build command (e.g. `npm ci && npm run build -w server && npx prisma migrate deploy`) and start command (`npm run start -w server`). Add the environment variables in Render's dashboard.
2. **Frontend on Vercel:** Import the repo → root `client/` → framework Vite → set `VITE_API_URL` to the Render URL.
3. Open the public URL on your **phone** and run the main flow.
4. Check `https://<backend>/health`.
5. Merge `ops/deploy` to `main`. From now on, merging to `main` deploys.

> Free-tier services may *sleep* when idle; the first request can take 30–60 s. Open the app a few minutes before your demo.

## Part C – Incident drill (25 minutes)

The instructor will **break something in production** for each team (see `Instructor/Instructor_Guide.md`), without telling you what. Your app will start failing. Work as an incident team:

| Role | Job |
|------|-----|
| Incident lead | coordinates, decides, keeps the timeline |
| Investigator(s) | read logs and the health check, and form hypotheses using the agent |
| Communicator | posts status updates in the class channel every 5 minutes |
| Scribe | writes the timeline for the postmortem |

Playbook:
1. **Acknowledge & assess:** what's broken, for whom, since when? Check `/health`.
2. **Check the golden signals:** errors (5xx rate), latency, traffic. Look at the Render logs and filter by `"level":50`, i.e. errors.
3. **What changed recently?** Deploys, environment variables, database.
4. **Use the agent to analyse evidence**, not to guess:
   ```
   Here are the last 50 log lines from production (secrets removed): <paste>.
   Here is our /health output: <paste>. Here is what changed recently: <list>.
   List the 3 most likely root causes, ranked, with the evidence for each, and what I should check next to confirm.
   ```
5. **Mitigate first** (roll back or fix the config), then find the root cause.
6. **Confirm recovery:** `/health` is OK and the main flow works on your phone.

> Before pasting logs into any AI tool, **remove secrets and personal data**.

## Part D – Documentation (5 minutes + after class)
- `docs/runbook.md` from `Templates/Runbook_template.md`: how to run, deploy, roll back, the environment variables, and known issues.
- `docs/postmortem-drill.md` from `Templates/Postmortem_template.md`: blameless, with a timeline and action items.

---

## Deliverables – M3 (before Session 10)
| Item | Evidence |
|------|----------|
| Public frontend + backend URLs in the README | README |
| `/health` endpoint and structured logs | code + screenshot of the log viewer |
| Runbook | `docs/runbook.md` |
| Postmortem of the drill | `docs/postmortem-drill.md` |
| All Must stories done; open bugs triaged | GitHub issues / project board |
| Demo Day slides (max 8 slides) | `docs/demo-day.pdf` |

## Grading (part of the final rubric – "Deployment & operations", 10 points)
| Level | Description |
|-------|-------------|
| 9–10 | Stable public URL; health check + JSON logs; clear runbook and a postmortem with real root cause and action items |
| 6–8 | Deployed; basic docs |
| 0–5 | Not deployed or unstable; no documentation |

## Exit ticket
Agree on the Demo Day run-sheet inside your team: who presents which part, who drives the live demo, and the backup plan (video) if the network fails.
