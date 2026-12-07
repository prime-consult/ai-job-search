"use client";

import { useEffect, useState } from "react";

type Run = {
  id: string;
  command: string;
  status: string;
  step: string;
  logs: string;
  artifacts: string;
  result_json: string;
};

export function RunStatus({ runId }: { runId: string | null }) {
  const [run, setRun] = useState<Run | null>(null);

  useEffect(() => {
    if (!runId) return;
    let alive = true;
    const tick = async () => {
      const res = await fetch(`/api/runs/${runId}`);
      if (!res.ok) return;
      const data = await res.json();
      if (alive) setRun(data.run);
    };
    tick();
    const id = setInterval(tick, 1500);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [runId]);

  if (!runId) return null;
  if (!run) return <p className="muted">Loading run {runId}…</p>;

  let artifacts: string[] = [];
  try {
    artifacts = JSON.parse(run.artifacts || "[]");
  } catch {
    artifacts = [];
  }

  return (
    <div className="panel" style={{ marginTop: "1rem" }}>
      <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
        <span className="badge mono">{run.status}</span>
        <span className="badge mono">{run.step || "—"}</span>
        <span className="muted mono">{run.id}</span>
      </div>
      <div className="log mono">{run.logs || "(no logs yet)"}</div>
      {artifacts.length > 0 && (
        <div style={{ marginTop: "0.75rem" }}>
          <strong>Artifacts</strong>
          <ul>
            {artifacts.map((a) => (
              <li key={a}>
                <a href={`/api/files/${a.split("/").map(encodeURIComponent).join("/")}`} target="_blank" rel="noreferrer">
                  {a}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
