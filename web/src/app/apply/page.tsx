"use client";

import { FormEvent, useState } from "react";
import { RunStatus } from "@/components/RunStatus";

export default function ApplyPage() {
  const [sourceUrl, setSourceUrl] = useState("");
  const [postingText, setPostingText] = useState("");
  const [runId, setRunId] = useState<string | null>(null);
  const [fit, setFit] = useState<{
    overall: number;
    verdict: string;
    markdown: string;
    company: string;
    role: string;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function evaluate(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setFit(null);
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ postingText, sourceUrl }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Apply failed");
      return;
    }
    setRunId(data.runId);
    if (data.result?.fit) setFit(data.result.fit);
  }

  async function proceed() {
    if (!runId) return;
    setLoading(true);
    setError("");
    const res = await fetch("/api/apply", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ runId, proceed: true, postingText, sourceUrl }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Draft/compile failed");
      return;
    }
  }

  return (
    <main>
      <h1>Apply</h1>
      <p className="muted">
        Guard → fit evaluation → confirm → draft CV/cover → compile PDFs. Posting text is treated as untrusted.
      </p>
      <form className="panel" onSubmit={evaluate}>
        <label>
          Source URL (optional)
          <input value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="https://…" />
        </label>
        <label>
          Job posting text
          <textarea value={postingText} onChange={(e) => setPostingText(e.target.value)} required />
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" disabled={loading} type="submit">
          {loading ? "Working…" : "Evaluate fit"}
        </button>
      </form>

      {fit && (
        <div className="panel" style={{ marginTop: "1rem" }}>
          <h3>
            {fit.role} at {fit.company}
          </h3>
          <p>
            <span className="badge">{fit.overall}/100</span> {fit.verdict}
          </p>
          <pre style={{ whiteSpace: "pre-wrap" }}>{fit.markdown}</pre>
          <button className="btn accent" type="button" disabled={loading} onClick={proceed}>
            Proceed with CV + cover letter
          </button>
        </div>
      )}
      <RunStatus runId={runId} />
    </main>
  );
}
