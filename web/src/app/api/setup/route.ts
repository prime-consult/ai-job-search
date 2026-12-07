import { NextRequest } from "next/server";
import { createRun, updateRun, appendLog } from "@/lib/db";
import { setupFromCvText } from "@/lib/llm";
import { writeWorkspaceFile } from "@/lib/workspace";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = (await req.json()) as {
      cvText?: string;
      answers?: Record<string, string>;
    };
    if (!body.cvText?.trim()) return jsonError("cvText required");
    const run = createRun("setup", body);
    updateRun(run.id, { status: "running", step: "llm_setup" });
    appendLog(run.id, "Generating profile files from CV");
    try {
      const result = await setupFromCvText(body.cvText, body.answers || {});
      for (const [rel, content] of Object.entries(result.files)) {
        if (typeof content === "string" && content.trim()) {
          writeWorkspaceFile(rel, content);
          appendLog(run.id, `Wrote ${rel}`);
        }
      }
      updateRun(run.id, {
        status: "succeeded",
        step: "done",
        result_json: JSON.stringify(result),
      });
      return jsonOk({ runId: run.id, result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog(run.id, `ERROR ${msg}`);
      updateRun(run.id, { status: "failed", step: "error", result_json: JSON.stringify({ error: msg }) });
      return jsonError(msg, 500);
    }
  });
}
