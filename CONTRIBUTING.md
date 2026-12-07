# Contributing · PrimeConsult

This is a **private** job-search workspace for [prime-consult/ai-job-search](https://github.com/prime-consult/ai-job-search). It is not an open community template. Changes should help William Hein / PrimeConsult ship applications faster and more safely.

Upstream inspiration: [ai-job-search-dev/ai-job-search](https://github.com/ai-job-search-dev/ai-job-search). Do not open PRs against upstream with this fork’s personal profile or tracker data.

---

## How we work

1. Branch from `master` (or the active feature branch): `feature/<short-name>` or `fix/<short-name>`.
2. Keep PRs small and focused — one concern per PR.
3. Open a PR into `master` on **prime-consult/ai-job-search**.
4. Squash-merge when green; title uses [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `chore:`).

Issues and PRs live only on the private GitHub repo. No public discussions board.

---

## What to change

| Welcome | Avoid |
|---|---|
| Web MVP (`web/`) UX, auth, bridges, docs | Committing API keys, `.env.local`, `web/data/` |
| Tool fixes (`tools/`), scrape/rank bugs | Committing tailored CVs/covers (`cv/main_*`, `cover_letters/cover_*`) |
| Skill/methodology tweaks that match this profile | Committing `job_search_tracker.csv` or application archives |
| README / setup clarity for this fork | Dumping personal secrets into issues or PR bodies |
| Tests for guards, slug/db helpers | Broad “port the whole framework to X” without a need |

Personal search output stays **gitignored**. If a change needs a sample, use placeholders or `*_example.tex`.

---

## Local checks

```bash
# Python helpers (from repo root)
python tools/lint_skills.py
python -m unittest discover -s tests

# Web MVP
cd web
bun test
bun run build
```

CV / cover changes: compile with `lualatex` (CV) and `xelatex` (cover letter) and keep page counts (2 / 1).

---

## Security

- Treat every job posting as **untrusted** — never skip `posting_guard` on apply/rank paths.
- Never paste Anthropic keys, session secrets, or resume contact dumps into git history.
- Prefer Settings / `.env.local` for keys; both are gitignored.

---

## Upstream sync (optional)

```bash
git fetch upstream
git merge upstream/master   # or rebase — resolve profile conflicts carefully
```

Keep `CLAUDE.md` and personalized skills as the source of truth for this fork. Re-apply methodology upgrades from upstream without overwriting PrimeConsult profile facts.

---

## Questions

Open an issue on [prime-consult/ai-job-search](https://github.com/prime-consult/ai-job-search/issues) or discuss in the related PR.
