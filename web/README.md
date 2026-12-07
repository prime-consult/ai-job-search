# PrimeConsult · Web MVP

<p align="center">
  <img src="docs/screenshots/web-home.png" alt="PrimeConsult web home" width="100%">
</p>

Local browser front door for the [PrimeConsult AI Job Search](https://github.com/prime-consult/ai-job-search) workspace.

Same disk tools and `.claude` methodology as the CLI — password-gated, single-user, no SaaS.

---

## Screens

| Home | Apply |
|---|---|
| <img src="docs/screenshots/web-home.png" alt="Home" width="100%"> | <img src="docs/screenshots/web-apply.png" alt="Apply" width="100%"> |

| Login | Settings |
|---|---|
| <img src="docs/screenshots/web-login.png" alt="Login" width="100%"> | <img src="docs/screenshots/web-settings.png" alt="Settings" width="100%"> |

---

## Start

```bash
cd web
cp .env.example .env.local
bun install
bun dev
```

Open http://localhost:3000 · default password `changeme` (`APP_PASSWORD`).

Paste `ANTHROPIC_API_KEY` in **Settings** or `.env.local`.

| Env | Purpose |
|---|---|
| `APP_PASSWORD` | Local gate |
| `ANTHROPIC_API_KEY` | Fit + draft LLM calls |
| `SESSION_SECRET` | Session JWT |
| `WORKSPACE_ROOT` | Repo root (default: parent of `web/`) |

---

## Routes

```text
Setup → Scrape → Rank → Apply → Tracker → Report
                      ↖ Settings (API key)
```

| Route | Behavior |
|---|---|
| `/setup` | CV paste → profile files |
| `/scrape` | JSON ingest → `scrape_state.py` |
| `/rank` | Score seen jobs |
| `/apply` | Guard → fit → draft → LaTeX PDFs |
| `/tracker` | `job_search_tracker.csv` |
| `/report` | `html_report.py` |
| `/settings` | Save Anthropic key |

Apply always treats postings as untrusted (`posting_guard`). Run log: SQLite in `web/data/` (gitignored).

---

## Dev

```bash
bun test
bun run build
```

**Windows:** if native Next SWC crashes, fall back to `@next/swc-wasm-nodejs` matching your Next version (see parent docs / prior notes).

---

## Scope (issue #1)

**In:** login, six workflows, Python bridge, draft/compile, file download.  
**Out:** multi-tenant auth, interview mock, Gmail/Notion sync, portal wizards, hosted SaaS.

Parent README: [`../README.md`](../README.md) · PR: [#2](https://github.com/prime-consult/ai-job-search/pull/2)
