import { NextRequest } from "next/server";
import { createRun, updateRun, appendLog } from "@/lib/db";
import { scrapeStateCandidates, scrapeStateStore, writeTempJson } from "@/lib/python";
import { listSeenJobs } from "@/lib/workspace";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function GET() {
  return withAuth(async () => jsonOk({ jobs: listSeenJobs() }));
}

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = (await req.json()) as {
      jobs?: Array<{
        title: string;
        company: string;
        url: string;
        location?: string;
        date?: string;
      }>;
    };
    if (!body.jobs?.length) {
      return jsonError("Provide jobs[] from a portal/search pass (CLI portals or pasted results)");
    }
    const run = createRun("scrape", body);
    updateRun(run.id, { status: "running", step: "candidates" });
    try {
      const today = new Date().toISOString().slice(0, 10);
      const enriched = body.jobs.map((j) => ({
        ...j,
        location: j.location || "",
        date: j.date || today,
        portal: "web",
        source: "websearch",
      }));
      const tmp = await writeTempJson(enriched, "scrape-cand");
      appendLog(run.id, `candidates input ${enriched.length}`);
      const selected = (await scrapeStateCandidates(tmp)) as {
        selected: typeof enriched;
      };
      appendLog(run.id, `selected ${selected.selected?.length ?? 0}`);

      const storePayload = (selected.selected || []).map((j) => ({
        ...j,
        first_seen: today,
        posted_date: j.date || today,
        deadline: null,
        employment_type: null,
        fit: "medium",
        status: "new",
        portal: "web",
        source: "websearch",
      }));
      const storeTmp = await writeTempJson(storePayload, "scrape-store");
      updateRun(run.id, { step: "store" });
      const stored = await scrapeStateStore(storeTmp);
      updateRun(run.id, {
        status: "succeeded",
        step: "done",
        result_json: JSON.stringify({ selected, stored }),
      });
      return jsonOk({ runId: run.id, selected, stored, jobs: listSeenJobs() });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog(run.id, `ERROR ${msg}`);
      updateRun(run.id, { status: "failed", result_json: JSON.stringify({ error: msg }) });
      return jsonError(msg, 500);
    }
  });
}
