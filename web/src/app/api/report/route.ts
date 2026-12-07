import { createRun, updateRun, appendLog } from "@/lib/db";
import { runHtmlReport } from "@/lib/python";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function POST() {
  return withAuth(async () => {
    const run = createRun("report", {});
    updateRun(run.id, { status: "running", step: "html_report" });
    try {
      appendLog(run.id, "Running tools/html_report.py");
      const result = await runHtmlReport();
      appendLog(run.id, result.stdout.slice(-1000));
      if (result.code !== 0) {
        throw new Error(result.stderr || result.stdout || "html_report failed");
      }
      updateRun(run.id, {
        status: "succeeded",
        step: "done",
        result_json: JSON.stringify({ stdout: result.stdout.slice(-2000) }),
      });
      return jsonOk({ runId: run.id, ok: true, output: result.stdout.slice(-2000) });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      appendLog(run.id, `ERROR ${msg}`);
      updateRun(run.id, { status: "failed", result_json: JSON.stringify({ error: msg }) });
      return jsonError(msg, 500);
    }
  });
}
