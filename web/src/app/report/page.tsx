"use client";

import { useState } from "react";
import { RunStatus } from "@/components/RunStatus";

export default function ReportPage() {
  const [runId, setRunId] = useState<string | null>(null);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function generate() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/report", { method: "POST" });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Report failed");
      return;
    }
    setRunId(data.runId);
    setOutput(data.output || "");
  }

  return (
    <main>
      <h1>HTML report</h1>
      <p className="muted">
        Runs <span className="mono">tools/html_report.py</span> against the workspace tracker.
      </p>
      <div className="panel">
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" type="button" disabled={loading} onClick={generate}>
          {loading ? "Generating…" : "Generate report"}
        </button>
      </div>
      <RunStatus runId={runId} />
      {output && (
        <pre className="panel mono" style={{ marginTop: "1rem", whiteSpace: "pre-wrap" }}>
          {output}
        </pre>
      )}
    </main>
  );
}
