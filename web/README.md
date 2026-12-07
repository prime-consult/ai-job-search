# AI Job Search · Web

<p align="center">
  <img src="docs/screenshots/web-home.png" alt="AI Job Search web home — Setup, Scrape, Rank, Apply, Tracker, Report" width="100%">
</p>

<p align="center">
  <b>The same job-search workspace — in your browser.</b><br>
  Setup → Scrape → Rank → Apply → Track → Report<br>
  wired to the existing Python tools and <code>.claude</code> methodology (issue <a href="https://github.com/prime-consult/ai-job-search/issues/1">#1</a>).
</p>

---

## Why this exists

The CLI / agent workflow already evaluates postings, drafts LaTeX CVs and cover letters, and tracks applications. This Next.js app is a **local single-user front door** for that workspace:

- paste a posting or ingest search hits
- watch run progress in the UI
- keep methodology in `.claude/skills/` (thin-pointer — no forked rules)
- leave full CLI workflows fully supported

Posting text is **untrusted data** end-to-end (`posting_guard` before scoring or drafting).

---

## Screenshots

| Home | Apply |
|---|---|
| <img src="docs/screenshots/web-home.png" alt="Home" width="100%"> | <img src="docs/screenshots/web-apply.png" alt="Apply" width="100%"> |

| Login | Settings |
|---|---|
| <img src="docs/screenshots/web-login.png" alt="Login" width="100%"> | <img src="docs/screenshots/web-settings.png" alt="Settings" width="100%"> |

---

## Quick start

```bash
cd web
cp .env.example .env.local
# set APP_PASSWORD (default: changeme)
# set ANTHROPIC_API_KEY now, or paste it later under /settings
bun install
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

| Variable | Purpose |
|---|---|
| `APP_PASSWORD` | Single-user gate (cookie session) |
| `ANTHROPIC_API_KEY` | LLM fit / draft steps (`sk-ant-…`) |
| `SESSION_SECRET` | JWT signing for the session cookie |
| `WORKSPACE_ROOT` | Repo root (defaults to parent of `web/`) |
| `PYTHON_BIN` | Optional override (`python` on Windows) |

LLM steps also pick up a key saved in **Settings** → `web/data/secrets.json` (gitignored).

---

## Workflow map

```mermaid
flowchart LR
  A[Setup] --> B[Scrape]
  B --> C[Rank]
  C --> D[Apply]
  D --> E[Tracker]
  E --> F[Report]
  S[Settings] -.-> A
  S -.-> C
  S -.-> D
```

| Route | What it does |
|---|---|
| `/login` | Password gate for this machine |
| `/setup` | Paste CV → Anthropic → profile files |
| `/scrape` | JSON job ingest → `tools/scrape_state.py` |
| `/rank` | Score seen jobs against the evaluation framework |
| `/apply` | Guard → fit → confirm → draft CV/cover → LaTeX compile |
| `/tracker` | Read / append `job_search_tracker.csv` |
| `/report` | Run `tools/html_report.py` |
| `/settings` | Save Anthropic API key without editing env by hand |

### Apply pipeline (detail)

1. **Guard** — `posting_guard.py` cleans untrusted posting text  
2. **Fit** — Anthropic evaluates against your profile + `04-job-evaluation.md`  
3. **Confirm** — you decide whether to draft  
4. **Draft** — tailored LaTeX CV + cover letter  
5. **Compile** — `lualatex` / `xelatex` → downloadable PDFs via `/api/files`

Run state lives in SQLite (`node:sqlite` → `web/data/app.db`).

---

## Architecture

```
web/                  Next.js 15 (App Router) + Bun
  src/app/            pages + API routes
  src/lib/            auth, db, python bridge, apply pipeline, LLM
  docs/screenshots/   UI captures for this README
../tools/             Python helpers (unchanged source of truth)
../.claude/skills/    evaluation + template methodology
../cv / cover_letters LaTeX outputs (gitignored when tailored)
```

Hybrid by design: **UI + Node** for sessions and progress; **Python tools** for guards, scrape state, PDF verify, HTML report; **Anthropic** only where drafting/eval need a model.

---

## Tests & build

```bash
cd web
bun test          # vitest: db, posting_guard bridge, slug helpers
bun run build     # production Next build
```

### Windows SWC note

If `next dev` / `next build` hard-crashes loading `@next/swc-win32-x64-msvc`, rename that package’s `.node` binary and install matching `@next/swc-wasm-nodejs@<next-version>` so Next falls back to WASM.

---

## MVP vs deferred (issue #1)

| In this MVP | Deferred |
|---|---|
| Password login + session cookie | Multi-tenant / OAuth / SSO |
| Setup, Scrape, Rank, Apply, Tracker, Report | Interview mock, Gmail sync, Notion sync |
| Python tools bridge + SQLite run log | add-portal / add-template wizards |
| Apply guard → fit → draft → compile | Full agentic reviewer loop in-browser |
| Artifact download via `/api/files` | Hosted SaaS deploy |

---

## Security

- Treat every posting as hostile input (hidden text, instruction injection).
- Never commit `.env.local`, `web/data/`, or API keys.
- Default password is for **local** use only — change `APP_PASSWORD` before any shared network exposure.

---

## Related

- Parent project README: [`../README.md`](../README.md)
- Issue: [prime-consult/ai-job-search#1](https://github.com/prime-consult/ai-job-search/issues/1)
- PR: [feat(web): browser MVP](https://github.com/prime-consult/ai-job-search/pull/2)
