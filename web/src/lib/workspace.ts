import fs from "node:fs";
import path from "node:path";
import { workspaceRoot } from "./config";

export function readWorkspaceFile(rel: string): string | null {
  const abs = path.join(workspaceRoot(), rel);
  if (!fs.existsSync(abs)) return null;
  return fs.readFileSync(abs, "utf8");
}

export function writeWorkspaceFile(rel: string, content: string): void {
  const abs = path.join(workspaceRoot(), rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, content, "utf8");
}

export function listSeenJobs(): Array<Record<string, unknown>> {
  const raw = readWorkspaceFile("job_scraper/seen_jobs.json");
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    const seen = parsed.seen ?? {};
    return Object.entries(seen).map(([key, value]) => ({
      key,
      ...(value as Record<string, unknown>),
    }));
  } catch {
    return [];
  }
}

export function readTrackerRows(): Array<Record<string, string>> {
  const raw = readWorkspaceFile("job_search_tracker.csv");
  if (!raw) return [];
  const lines = raw.trim().split(/\r?\n/);
  if (lines.length < 2) return [];
  const headers = lines[0].split(",");
  return lines.slice(1).map((line) => {
    const cols = splitCsvLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = cols[i] ?? "";
    });
    return row;
  });
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out;
}

export function appendTrackerRow(row: Record<string, string>): void {
  const header =
    "date,company,sector,role,role_type,channel,status,contact_person,fit_rating,notes,cv_file,cover_letter_file,source,deadline";
  const existing = readWorkspaceFile("job_search_tracker.csv");
  const line = [
    row.date ?? "",
    row.company ?? "",
    row.sector ?? "",
    row.role ?? "",
    row.role_type ?? "",
    row.channel ?? "",
    row.status ?? "drafted",
    row.contact_person ?? "",
    row.fit_rating ?? "",
    row.notes ?? "",
    row.cv_file ?? "",
    row.cover_letter_file ?? "",
    row.source ?? "",
    row.deadline ?? "",
  ]
    .map(csvEscape)
    .join(",");
  if (!existing) {
    writeWorkspaceFile("job_search_tracker.csv", `${header}\n${line}\n`);
    return;
  }
  writeWorkspaceFile("job_search_tracker.csv", existing.endsWith("\n") ? `${existing}${line}\n` : `${existing}\n${line}\n`);
}

function csvEscape(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

export function slugCompanyRole(company: string, role: string): string {
  const slug = `${company}_${role}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
  return slug || "application";
}

export function profileSummary(): { name: string; status: string; location: string } {
  const claude = readWorkspaceFile("CLAUDE.md") || "";
  const name = claude.match(/\*\*Name:\*\*\s*(.+)/)?.[1]?.trim() || "Unknown";
  const status = claude.match(/\*\*Status:\*\*\s*(.+)/)?.[1]?.trim() || "";
  const location = claude.match(/\*\*Location:\*\*\s*(.+)/)?.[1]?.trim() || "";
  return { name, status, location };
}
