import fs from "node:fs";
import path from "node:path";
import { appendLog, updateRun } from "./db";
import { draftApplication, evaluateFit } from "./llm";
import { compileLatex, postingGuardText, verifyPdfPages } from "./python";
import {
  appendTrackerRow,
  slugCompanyRole,
  writeWorkspaceFile,
} from "./workspace";
import { workspaceRoot } from "./config";

export async function runApplyPipeline(opts: {
  runId: string;
  postingText: string;
  sourceUrl?: string;
  proceedAfterFit?: boolean;
  existingResult?: Record<string, unknown>;
}): Promise<Record<string, unknown>> {
  const { runId } = opts;
  const log = (line: string) => appendLog(runId, `[${new Date().toISOString()}] ${line}`);

  updateRun(runId, { status: "running", step: "guard" });
  log("Running posting_guard");
  const guard = await postingGuardText(opts.postingText);
  log(guard.verdict);
  if (/refused/i.test(guard.verdict)) {
    updateRun(runId, {
      status: "failed",
      step: "guard",
      result_json: JSON.stringify({ guard }),
    });
    return { ok: false, stage: "guard", guard };
  }

  let fit = opts.existingResult?.fit as
    | { overall: number; verdict: string; markdown: string; company: string; role: string }
    | undefined;

  if (!fit) {
    updateRun(runId, { step: "fit" });
    log("Evaluating fit via Anthropic (requires ANTHROPIC_API_KEY)");
    fit = await evaluateFit(guard.cleaned);
    log(`Fit ${fit.overall}/100 — ${fit.verdict}`);
    const result = {
      guard,
      fit,
      awaitingProceed: true,
    };
    updateRun(runId, {
      status: "awaiting_user",
      step: "fit_confirm",
      result_json: JSON.stringify(result),
    });
    return result;
  }

  if (!opts.proceedAfterFit) {
    updateRun(runId, {
      status: "awaiting_user",
      step: "fit_confirm",
      result_json: JSON.stringify({ guard, fit, awaitingProceed: true }),
    });
    return { guard, fit, awaitingProceed: true };
  }

  const slug = slugCompanyRole(fit.company, fit.role);
  updateRun(runId, { step: "draft" });
  log(`Drafting CV + cover for ${fit.company} / ${fit.role}`);
  const drafts = await draftApplication({
    postingText: guard.cleaned,
    company: fit.company,
    role: fit.role,
    slug,
  });

  const cvRel = `cv/main_${slug}.tex`;
  const coverRel = `cover_letters/cover_${slug}.tex`;
  writeWorkspaceFile(cvRel, drafts.cvTex);
  writeWorkspaceFile(coverRel, drafts.coverTex);
  log(`Wrote ${cvRel} and ${coverRel}`);

  updateRun(runId, { step: "compile" });
  log("Compiling CV with lualatex");
  const cvCompile = await compileLatex("cv", cvRel);
  log(`lualatex exit ${cvCompile.code}`);
  log("Compiling cover with xelatex");
  const coverCompile = await compileLatex("cover", coverRel);
  log(`xelatex exit ${coverCompile.code}`);

  const cvPdf = cvRel.replace(/\.tex$/, ".pdf");
  const coverPdf = coverRel.replace(/\.tex$/, ".pdf");
  const cvOk = fs.existsSync(path.join(workspaceRoot(), cvPdf));
  const coverOk = fs.existsSync(path.join(workspaceRoot(), coverPdf));

  if (cvOk) {
    const v = await verifyPdfPages(cvPdf, 2);
    log(`verify CV pages: exit ${v.code}`);
  }
  if (coverOk) {
    const v = await verifyPdfPages(coverPdf, 1);
    log(`verify cover pages: exit ${v.code}`);
  }

  const archiveDir = `documents/applications/${slug}`;
  writeWorkspaceFile(
    `${archiveDir}/job_posting.md`,
    `${guard.cleaned}\n\n## posting_guard\n\n${guard.verdict}\n`,
  );

  appendTrackerRow({
    date: new Date().toISOString().slice(0, 10),
    company: fit.company,
    role: fit.role,
    status: "drafted",
    fit_rating: String(fit.overall),
    cv_file: cvRel,
    cover_letter_file: coverRel,
    source: opts.sourceUrl || "",
    channel: opts.sourceUrl ? "portal" : "",
    notes: "Created via web MVP apply pipeline",
  });

  const artifacts = [cvRel, coverRel];
  if (cvOk) artifacts.push(cvPdf);
  if (coverOk) artifacts.push(coverPdf);

  const result = {
    ok: true,
    guard,
    fit,
    files: { cvRel, coverRel, cvPdf: cvOk ? cvPdf : null, coverPdf: coverOk ? coverPdf : null },
    compile: { cv: cvCompile.code, cover: coverCompile.code },
  };
  updateRun(runId, {
    status: "succeeded",
    step: "done",
    artifacts: JSON.stringify(artifacts),
    result_json: JSON.stringify(result),
  });
  log("Apply pipeline complete");
  return result;
}
