# AI Job Search · Web MVP

Browser front door for the AI Job Search workspace ([issue #1](https://github.com/prime-consult/ai-job-search/issues/1)).

## What this MVP covers

| Route | Behavior |
|---|---|
| `/setup` | CV paste → Anthropic → profile files |
| `/scrape` | JSON job ingest → `tools/scrape_state.py` |
| `/rank` | Score seen jobs via evaluation framework |
| `/apply` | Guard → fit → confirm → draft → LaTeX compile |
| `/tracker` | Read/append `job_search_tracker.csv` |
| `/report` | Run `tools/html_report.py` |

Deferred: interview mock, Gmail sync, Notion sync, add-portal, add-template, multi-tenant SaaS.

## Run

From repo root (or `web/`):

```bash
cd web
cp .env.example .env.local
# set APP_PASSWORD; set ANTHROPIC_API_KEY here or in the /settings UI after login
bun install
bun dev
```

Open http://localhost:3000 — default password is `changeme` unless you change `APP_PASSWORD`.

LLM flows need an Anthropic API key: paste it under **Settings** (or set `ANTHROPIC_API_KEY` in `.env.local`).

`WORKSPACE_ROOT` defaults to the parent of `web/` (the git repo root).

## Tests

```bash
cd web
bun test
```

## Notes

- Posting text is untrusted data end-to-end.
- Methodology stays in `.claude/skills/` (thin-pointer); the web app does not fork those rules.
- CLI workflows remain fully supported.
- Uses Node built-in `node:sqlite` (`DatabaseSync`) for run state under `web/data/`.
- If `next build` / `next dev` hard-crashes on Windows loading `@next/swc-win32-x64-msvc`, rename that package's `.node` binary and install matching `@next/swc-wasm-nodejs@<next-version>` so Next falls back to WASM.

## MVP vs deferred (issue #1)

| In MVP | Deferred |
|---|---|
| Password login + session cookie | Multi-tenant / OAuth / SSO |
| Setup, Scrape, Rank, Apply, Tracker, Report UI | Interview mock, Gmail sync, Notion sync |
| Python tools bridge + SQLite run log | add-portal / add-template wizards |
| Apply guard → fit → draft → compile | Full agentic reviewer loop in-browser |
| Artifact download via `/api/files` | Hosted SaaS deploy |
