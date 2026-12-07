import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { webDataDir } from "./config";

export type RunStatus = "queued" | "running" | "awaiting_user" | "succeeded" | "failed";

export type WorkflowRun = {
  id: string;
  command: string;
  status: RunStatus;
  step: string;
  logs: string;
  artifacts: string;
  input_json: string;
  result_json: string;
  created_at: string;
  updated_at: string;
};

let dbSingleton: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbSingleton) return dbSingleton;
  const dbPath = path.join(webDataDir(), "app.db");
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS workflow_runs (
      id TEXT PRIMARY KEY,
      command TEXT NOT NULL,
      status TEXT NOT NULL,
      step TEXT NOT NULL DEFAULT '',
      logs TEXT NOT NULL DEFAULT '',
      artifacts TEXT NOT NULL DEFAULT '[]',
      input_json TEXT NOT NULL DEFAULT '{}',
      result_json TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
  dbSingleton = db;
  return db;
}

export function createRun(command: string, input: unknown = {}): WorkflowRun {
  const db = getDb();
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO workflow_runs
      (id, command, status, step, logs, artifacts, input_json, result_json, created_at, updated_at)
     VALUES (?, ?, 'queued', '', '', '[]', ?, '{}', ?, ?)`,
  ).run(id, command, JSON.stringify(input), now, now);
  return getRun(id)!;
}

export function getRun(id: string): WorkflowRun | null {
  const row = getDb()
    .prepare(`SELECT * FROM workflow_runs WHERE id = ?`)
    .get(id) as WorkflowRun | undefined;
  return row ?? null;
}

export function listRuns(limit = 50): WorkflowRun[] {
  return getDb()
    .prepare(`SELECT * FROM workflow_runs ORDER BY created_at DESC LIMIT ?`)
    .all(limit) as WorkflowRun[];
}

export function updateRun(
  id: string,
  patch: Partial<Pick<WorkflowRun, "status" | "step" | "logs" | "artifacts" | "result_json">>,
): WorkflowRun | null {
  const current = getRun(id);
  if (!current) return null;
  const next = {
    status: patch.status ?? current.status,
    step: patch.step ?? current.step,
    logs: patch.logs ?? current.logs,
    artifacts: patch.artifacts ?? current.artifacts,
    result_json: patch.result_json ?? current.result_json,
    updated_at: new Date().toISOString(),
  };
  getDb()
    .prepare(
      `UPDATE workflow_runs
       SET status = ?, step = ?, logs = ?, artifacts = ?, result_json = ?, updated_at = ?
       WHERE id = ?`,
    )
    .run(next.status, next.step, next.logs, next.artifacts, next.result_json, next.updated_at, id);
  return getRun(id);
}

export function appendLog(id: string, line: string): void {
  const current = getRun(id);
  if (!current) return;
  const logs = current.logs ? `${current.logs}\n${line}` : line;
  updateRun(id, { logs });
}
