"use client";

import { FormEvent, useEffect, useState } from "react";

type Row = Record<string, string>;

export default function TrackerPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("applied");
  const [error, setError] = useState("");

  async function refresh() {
    const res = await fetch("/api/tracker");
    if (res.ok) {
      const data = await res.json();
      setRows(data.rows || []);
    }
  }

  useEffect(() => {
    refresh();
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const res = await fetch("/api/tracker", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ company, role, status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed");
      return;
    }
    setRows(data.rows || []);
    setCompany("");
    setRole("");
  }

  return (
    <main>
      <h1>Tracker</h1>
      <p className="muted">Reads and appends job_search_tracker.csv in the workspace.</p>
      <form className="panel" onSubmit={onSubmit}>
        <div className="grid-2">
          <label>
            Company
            <input value={company} onChange={(e) => setCompany(e.target.value)} required />
          </label>
          <label>
            Role
            <input value={role} onChange={(e) => setRole(e.target.value)} required />
          </label>
        </div>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="drafted">drafted</option>
            <option value="applied">applied</option>
            <option value="interview">interview</option>
            <option value="rejected">rejected</option>
            <option value="no_response">no_response</option>
            <option value="offer">offer</option>
          </select>
        </label>
        {error && <p style={{ color: "var(--accent-2)" }}>{error}</p>}
        <button className="btn accent" type="submit">
          Add / update row
        </button>
      </form>
      <div className="panel" style={{ marginTop: "1rem" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Company</th>
              <th>Role</th>
              <th>Status</th>
              <th>Fit</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={`${r.company}-${r.role}-${i}`}>
                <td>{r.date}</td>
                <td>{r.company}</td>
                <td>{r.role}</td>
                <td>{r.status}</td>
                <td>{r.fit_rating}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
