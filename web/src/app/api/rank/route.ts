import { NextRequest } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { createRun, updateRun, appendLog } from "@/lib/db";
import { evaluateFit } from "@/lib/llm";
import { listSeenJobs } from "@/lib/workspace";
import { workspaceRoot } from "@/lib/config";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = (await req.json().catch(() => ({}))) as { limit?: number };
    const limit = body.limit ?? 5;
    const run = createRun("rank", { limit });
    updateRun(run.id, { status: "running", step: "score" });
    try {
      const jobs = listSeenJobs()
        .filter((j) => j.status === "new" || !j.rank_score)
        .slice(0, limit);
      appendLog(run.id, `Scoring ${jobs.length} jobs`);
      const seenPath = path.join(workspaceRoot(), "job_scraper/seen_jobs.json");
      const store = JSON.parse(fs.readFileSync(seenPath, "utf8"));
      const ranked: unknown[] = [];
      for (const job of jobs) {
        const key = String(job.key);
        const url = String(job.url || "");
        appendLog(run.id, `Ranking ${job.title} @ ${job.company}`);
        const posting = `Title: ${job.title}\nCompany: ${job.company}\nLocation: ${job.location || ""}\nURL: ${url}\n`;
        const fit = await evaluateFit(posting);
        const entry = store.seen[key];
        if (entry) {
          entry.rank_score = fit.overall;
          entry.rank_verdict = fit.verdict;
          entry.rank_date = new Date().toISOString().slice(0, 10);
          entry.status = "ranked";
          entry.strengths = [fit.markdown.slice(0, 200)];
          entry.gaps = [];
        }
        ranked.push({ key, ...fit, title: job.title, company: job.company, url });
      }
      fs.writeFileSync(seenPath, JSON.stringify(store, null, 2), "utf8");
      updateRun(run.id, {
        status: "succeeded",
        step: "done",
        result_json: JSON.stringify({ ranked }),
      });
      return jsonOk({ runId: run.id, ranked });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog(run.id, `ERROR ${msg}`);
      updateRun(run.id, { status: "failed", result_json: JSON.stringify({ error: msg }) });
      return jsonError(msg, 500);
    }
  });
}
