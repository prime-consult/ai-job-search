"use client";

import { FormEvent, useEffect, useState } from "react";

export default function SettingsPage() {
  const [key, setKey] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [configured, setConfigured] = useState(false);
  const [source, setSource] = useState("none");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    void (async () => {
      const res = await fetch("/api/settings");
      const data = await res.json();
      setConfigured(Boolean(data.anthropic?.configured));
      setHint(data.anthropic?.hint ?? null);
      setSource(data.source || "none");
    })();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSaved("");
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ anthropicApiKey: key }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Save failed");
      return;
    }
    setConfigured(true);
    setHint(data.anthropic?.hint ?? null);
    setSource(data.source || "secrets");
    setKey("");
    setSaved("API key saved. Setup / Apply can call Anthropic now.");
  }

  return (
    <main>
      <h1>Settings</h1>
      <p className="muted">
        LLM steps (Setup, Rank, Apply drafts) need an Anthropic API key from{" "}
        <a href="https://console.anthropic.com/settings/keys" target="_blank" rel="noreferrer">
          console.anthropic.com
        </a>
        . Stored in <code>web/data/secrets.json</code> and <code>web/.env.local</code> (gitignored).
      </p>
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <p style={{ margin: 0 }}>
          Status:{" "}
          {configured ? (
            <>
              configured (<code>{hint}</code>, source: {source})
            </>
          ) : (
            <span style={{ color: "var(--accent-2)" }}>not set</span>
          )}
        </p>
      </div>
      <form className="panel" onSubmit={onSubmit}>
        <label>
          Anthropic API key
          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="sk-ant-…"
            autoComplete="off"
            required
          />
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        {saved && <p style={{ color: "var(--ok, #2a9d8f)" }}>{saved}</p>}
        <button className="btn accent" disabled={loading} type="submit">
          {loading ? "Saving…" : "Save key"}
        </button>
      </form>
    </main>
  );
}
