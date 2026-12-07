import { NextRequest } from "next/server";
import { createRun, getRun, updateRun, appendLog } from "@/lib/db";
import { runApplyPipeline } from "@/lib/apply-pipeline";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = (await req.json()) as {
      postingText?: string;
      sourceUrl?: string;
      runId?: string;
      proceed?: boolean;
    };

    if (body.runId && body.proceed) {
      const existing = getRun(body.runId);
      if (!existing) return jsonError("run not found", 404);
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(existing.result_json || "{}");
      } catch {
        parsed = {};
      }
      const postingText =
        body.postingText ||
        (existing.input_json && JSON.parse(existing.input_json).postingText) ||
        "";
      if (!postingText) return jsonError("missing postingText on run");
      try {
        const result = await runApplyPipeline({
          runId: body.runId,
          postingText,
          sourceUrl: body.sourceUrl || JSON.parse(existing.input_json || "{}").sourceUrl,
          proceedAfterFit: true,
          existingResult: parsed,
        });
        return jsonOk({ runId: body.runId, result });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        appendLog(body.runId, `ERROR ${msg}`);
        updateRun(body.runId, { status: "failed", result_json: JSON.stringify({ error: msg }) });
        return jsonError(msg, 500);
      }
    }

    if (!body.postingText?.trim()) return jsonError("postingText required");
    const run = createRun("apply", {
      postingText: body.postingText,
      sourceUrl: body.sourceUrl || "",
    });
    try {
      const result = await runApplyPipeline({
        runId: run.id,
        postingText: body.postingText,
        sourceUrl: body.sourceUrl,
        proceedAfterFit: false,
      });
      return jsonOk({ runId: run.id, result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog(run.id, `ERROR ${msg}`);
      updateRun(run.id, { status: "failed", result_json: JSON.stringify({ error: msg }) });
      return jsonError(msg, 500);
    }
  });
}
