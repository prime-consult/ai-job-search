"use client";

import { useState } from "react";
import { RunStatus } from "@/components/RunStatus";

export default function RankPage() {
  const [limit, setLimit] = useState(3);
  const [runId, setRunId] = useState<string | null>(null);
  const [ranked, setRanked] = useState<Array<Record<string, unknown>>>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function runRank() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/rank", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ limit }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Rank failed");
      return;
    }
    setRunId(data.runId);
    setRanked(data.ranked || []);
  }

  return (
    <main>
      <h1>Rank</h1>
      <p className="muted">Score new seen jobs with the evaluation framework (Anthropic).</p>
      <div className="panel">
        <label>
          Max jobs
          <input
            type="number"
            min={1}
            max={20}
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
          />
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" type="button" disabled={loading} onClick={runRank}>
          {loading ? "Ranking…" : "Rank new jobs"}
        </button>
      </div>
      <RunStatus runId={runId} />
      {ranked.length > 0 && (
        <div className="panel" style={{ marginTop: "1rem" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Score</th>
                <th>Verdict</th>
                <th>Title</th>
                <th>Company</th>
              </tr>
            </thead>
            <tbody>
              {ranked.map((r) => (
                <tr key={String(r.key)}>
                  <td>{String(r.overall)}</td>
                  <td>{String(r.verdict)}</td>
                  <td>{String(r.title)}</td>
                  <td>{String(r.company)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
