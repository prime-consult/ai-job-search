"use client";

import { FormEvent, useState } from "react";
import { RunStatus } from "@/components/RunStatus";

export default function SetupPage() {
  const [cvText, setCvText] = useState("");
  const [status, setStatus] = useState("");
  const [location, setLocation] = useState("Aarhus, Denmark");
  const [targets, setTargets] = useState("full-stack, backend, AI engineer");
  const [runId, setRunId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/setup", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        cvText,
        answers: { status, location, targets },
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Setup failed");
      return;
    }
    setRunId(data.runId);
  }

  return (
    <main>
      <h1>Profile setup</h1>
      <p className="muted">Paste a CV and answer a few questions. Writes CLAUDE.md / skill files via Anthropic.</p>
      <form className="panel" onSubmit={onSubmit}>
        <label>
          CV text
          <textarea value={cvText} onChange={(e) => setCvText(e.target.value)} required />
        </label>
        <div className="grid-2">
          <label>
            Employment status
            <input value={status} onChange={(e) => setStatus(e.target.value)} placeholder="Searching full-time" />
          </label>
          <label>
            Location
            <input value={location} onChange={(e) => setLocation(e.target.value)} />
          </label>
        </div>
        <label>
          Target roles
          <input value={targets} onChange={(e) => setTargets(e.target.value)} />
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" disabled={loading} type="submit">
          {loading ? "Running…" : "Generate profile"}
        </button>
      </form>
      <RunStatus runId={runId} />
    </main>
  );
}
