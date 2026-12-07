# PrimeConsult · AI Job Search

<p align="center">
  <img src="web/docs/screenshots/web-home.png" alt="PrimeConsult AI Job Search — browser workspace" width="100%">
</p>

<p align="center">
  <b>Private job-search OS for William Hein / PrimeConsult.</b><br>
  Scrape → rank → draft → compile → track — from the agent CLI or the local web UI.
</p>

<p align="center">
  <a href="https://github.com/prime-consult/ai-job-search"><img src="https://img.shields.io/badge/github-prime--consult%2Fai--job--search-0f7a6c?style=flat" alt="prime-consult/ai-job-search"></a>
  &nbsp;
  <img src="https://img.shields.io/badge/stack-Claude_+_Next.js_+_Python-c45c26?style=flat" alt="stack">
  &nbsp;
  <img src="https://img.shields.io/badge/mode-private_workspace-0c1a1f?style=flat" alt="private">
</p>

---

## What this is

A **local workspace**, not a SaaS product. Profile, methodology, and tools live in the repo. Agents (and the optional browser app) run against that disk state.

| Layer | Role |
|---|---|
| `.claude/skills/` | Fit scoring, CV/cover rules, scrape strategy |
| `tools/` | Guards, scrape/rank state, PDF verify, HTML report |
| `cv/` · `cover_letters/` | LaTeX templates + tailored drafts |
| `web/` | Next.js MVP UI (issue [#1](https://github.com/prime-consult/ai-job-search/issues/1)) |

Based on the open [ai-job-search](https://github.com/ai-job-search-dev/ai-job-search) framework — this fork is personalized for PrimeConsult and stays private.

---

## Loop

```text
  /setup  →  /scrape  →  /rank  →  /apply  →  /interview  →  /outcome
                              ↘            ↗
                               web UI (optional)
```

1. **Setup** — profile into `CLAUDE.md` + skill files  
2. **Scrape** — find roles, dedupe into `job_scraper/seen_jobs.json`  
3. **Rank** — triage scores, shortlist  
4. **Apply** — guard posting → fit → CV + cover PDF → tracker row  
5. **Interview / outcome** — prep packs and status updates  

Postings are **untrusted input**. Every apply path runs `posting_guard` before scoring or drafting.

---

## Run it

### Agent CLI

Needs Claude Code (or another agent that loads this repo), Python 3.10+, Bun, and LaTeX (`lualatex` + `xelatex`).

```bash
# in this repo
 /setup
 /scrape
 /rank
 /apply <url-or-paste>
```

Profile lives in `CLAUDE.md`. Deeper install notes: [`SETUP.md`](SETUP.md).

### Browser MVP

<p align="center">
  <img src="web/docs/screenshots/web-apply.png" alt="Apply flow in the web UI" width="48%">
  &nbsp;
  <img src="web/docs/screenshots/web-settings.png" alt="Settings — Anthropic API key" width="48%">
</p>

```bash
cd web
cp .env.example .env.local   # APP_PASSWORD + ANTHROPIC_API_KEY (or use /settings)
bun install
bun dev                      # http://localhost:3000
```

| Page | Job |
|---|---|
| `/setup` | Paste CV → write profile |
| `/scrape` | Ingest JSON hits |
| `/rank` | Score seen jobs |
| `/apply` | Guard → fit → draft → compile |
| `/tracker` | `job_search_tracker.csv` |
| `/report` | HTML dashboard |
| `/settings` | Anthropic API key |

Full web docs + more shots: [`web/README.md`](web/README.md).

---

## Candidate (this workspace)

| | |
|---|---|
| **Name** | William Hein |
| **Org** | PrimeConsult / Heitech.dk |
| **Base** | Aarhus, Denmark · remote EU / Americas / global |
| **Focus** | Full-stack · backend · AI agents · TypeScript · Go · Python |
| **Floor** | ≥ $4,000 USD/mo · product shipping ownership · remote-friendly |

---

## Repo map

```text
.
├── CLAUDE.md                 # profile + agent brief
├── .claude/                  # commands, skills, agents
├── tools/                    # Python helpers
├── cv/  cover_letters/       # LaTeX
├── web/                      # browser MVP
├── job_scraper/              # seen jobs state
└── documents/applications/   # per-role archives
```

Personal outputs (tailored PDFs, tracker CSV, secrets) stay gitignored.

---

## Links

- GitHub: [prime-consult/ai-job-search](https://github.com/prime-consult/ai-job-search)
- Web PR: [#2](https://github.com/prime-consult/ai-job-search/pull/2)
- LinkedIn: [hein-william](https://www.linkedin.com/in/hein-william/)
- Portfolio: [heitech.dk](https://heitech.dk)
