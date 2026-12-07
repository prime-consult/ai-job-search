import Link from "next/link";
import { profileSummary } from "@/lib/workspace";

export default function HomePage() {
  const profile = profileSummary();
  return (
    <main className="hero">
      <p className="badge">Issue #1 · browser MVP</p>
      <h1>The job search that runs in your browser.</h1>
      <p>
        Setup, scrape, rank, apply, track, and report — wired to the same workspace tools and evaluation
        methodology as the CLI. Profile on disk: <strong>{profile.name}</strong>
        {profile.location ? ` · ${profile.location}` : ""}.
      </p>
      <div className="cta-row">
        <Link className="btn accent" href="/setup">
          Start setup
        </Link>
        <Link className="btn secondary" href="/apply">
          Apply to a role
        </Link>
        <Link className="btn secondary" href="/tracker">
          Open tracker
        </Link>
      </div>
      <div className="grid-2" style={{ marginTop: "2rem" }}>
        <div className="panel">
          <h3>Deterministic tools</h3>
          <p className="muted">posting_guard, scrape_state, verify_pdf, html_report, LaTeX compile</p>
        </div>
        <div className="panel">
          <h3>LLM steps</h3>
          <p className="muted">Fit evaluation and drafting via Anthropic, guided by .claude skill specs</p>
        </div>
      </div>
    </main>
  );
}
