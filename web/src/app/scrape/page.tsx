"use client";

import { FormEvent, useEffect, useState } from "react";
import { RunStatus } from "@/components/RunStatus";

type Job = {
  key?: string;
  title?: string;
  company?: string;
  url?: string;
  location?: string;
  fit?: string;
  status?: string;
  rank_score?: number;
};

export default function ScrapePage() {
  const [jsonText, setJsonText] = useState(
    '[\n  {\n    "title": "Example Engineer",\n    "company": "Acme",\n    "url": "https://example.com/jobs/1",\n    "location": "Remote"\n  }\n]',
  );
  const [jobs, setJobs] = useState<Job[]>([]);
  const [runId, setRunId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refresh() {
    const res = await fetch("/api/scrape");
    if (res.ok) {
      const data = await res.json();
      setJobs(data.jobs || []);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setLoading(false);
      setError("Invalid JSON");
      return;
    }
    const res = await fetch("/api/scrape", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jobs: parsed }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Scrape store failed");
      return;
    }
    setRunId(data.runId);
    setJobs(data.jobs || []);
  }

  return (
    <main>
      <h1>Scrape / ingest</h1>
      <p className="muted">
        Paste portal/search hits as JSON. Dedupes and stores via <span className="mono">tools/scrape_state.py</span>.
      </p>
      <form className="panel" onSubmit={onSubmit}>
        <label>
          Jobs JSON array
          <textarea className="mono" value={jsonText} onChange={(e) => setJsonText(e.target.value)} />
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" disabled={loading} type="submit">
          {loading ? "Storing…" : "Dedupe & store"}
        </button>
      </form>
      <RunStatus runId={runId} />
      <div className="panel" style={{ marginTop: "1rem" }}>
        <h3>Seen jobs ({jobs.length})</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Fit</th>
              <th>Title</th>
              <th>Company</th>
              <th>Status</th>
              <th>URL</th>
            </tr>
          </thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.key || j.url}>
                <td>{j.rank_score ?? j.fit ?? "—"}</td>
                <td>{j.title}</td>
                <td>{j.company}</td>
                <td>{j.status}</td>
                <td>
                  {j.url ? (
                    <a href={String(j.url)} target="_blank" rel="noreferrer">
                      link
                    </a>
                  ) : (
                    "—"
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
