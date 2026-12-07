import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { pythonBin, workspaceRoot } from "./config";

export type PythonResult = {
  code: number;
  stdout: string;
  stderr: string;
};

export function runPython(
  scriptRel: string,
  args: string[],
  opts: { cwd?: string; input?: string; timeoutMs?: number } = {},
): Promise<PythonResult> {
  const cwd = opts.cwd ?? workspaceRoot();
  const script = path.join(cwd, scriptRel);
  const bin = pythonBin();
  const timeoutMs = opts.timeoutMs ?? 120_000;

  return new Promise((resolve, reject) => {
    const child = spawn(bin, [script, ...args], {
      cwd,
      env: { ...process.env, PYTHONUTF8: "1" },
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`Python timed out after ${timeoutMs}ms: ${scriptRel}`));
    }, timeoutMs);

    child.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr });
    });
    if (opts.input != null) {
      child.stdin.write(opts.input);
      child.stdin.end();
    } else {
      child.stdin.end();
    }
  });
}

export async function writeTempJson(data: unknown, prefix = "aijs"): Promise<string> {
  const file = path.join(os.tmpdir(), `${prefix}-${crypto.randomUUID()}.json`);
  await fs.promises.writeFile(file, JSON.stringify(data, null, 2), "utf8");
  return file;
}

export async function postingGuardText(text: string): Promise<{
  verdict: string;
  cleaned: string;
  raw: string;
}> {
  const tmp = path.join(os.tmpdir(), `posting-${crypto.randomUUID()}.txt`);
  await fs.promises.writeFile(tmp, text, "utf8");
  try {
    const result = await runPython("tools/posting_guard.py", ["--in", tmp, "--text", "--json"], {
      timeoutMs: 60_000,
    });
    const raw = result.stdout.trim() || result.stderr.trim();
    let verdict = "posting_guard: unknown";
    let cleaned = text;
    try {
      const parsed = JSON.parse(result.stdout);
      verdict = parsed.verdict ?? verdict;
      cleaned = parsed.cleaned_text ?? parsed.text ?? cleaned;
    } catch {
      const line = raw.split(/\r?\n/).find((l) => l.includes("posting_guard:"));
      if (line) verdict = line.trim();
      cleaned = text;
    }
    return { verdict, cleaned, raw };
  } finally {
    await fs.promises.unlink(tmp).catch(() => undefined);
  }
}

export async function scrapeStateCandidates(resultsPath: string): Promise<unknown> {
  const result = await runPython("tools/scrape_state.py", ["candidates", "--results", resultsPath]);
  if (result.code !== 0) {
    throw new Error(result.stderr || result.stdout || "scrape_state candidates failed");
  }
  return JSON.parse(result.stdout);
}

export async function scrapeStateStore(resultsPath: string): Promise<unknown> {
  const result = await runPython("tools/scrape_state.py", ["store", "--results", resultsPath]);
  if (result.code !== 0) {
    throw new Error(result.stderr || result.stdout || "scrape_state store failed");
  }
  return JSON.parse(result.stdout);
}

export async function verifyPdfPages(pdfRel: string, pages: number): Promise<PythonResult> {
  return runPython("tools/verify_pdf.py", [pdfRel, "--pages", String(pages)]);
}

export async function runHtmlReport(): Promise<PythonResult> {
  return runPython("tools/html_report.py", [], { timeoutMs: 180_000 });
}

export async function compileLatex(
  kind: "cv" | "cover",
  texRel: string,
): Promise<PythonResult> {
  const cwd = workspaceRoot();
  const abs = path.join(cwd, texRel);
  const dir = path.dirname(abs);
  const file = path.basename(abs);
  const engine = kind === "cv" ? "lualatex" : "xelatex";
  const miktexBin = path.join(
    process.env.LOCALAPPDATA || "",
    "Programs",
    "MiKTeX",
    "miktex",
    "bin",
    "x64",
  );
  const envPath = process.env.Path || process.env.PATH || "";
  const env = {
    ...process.env,
    Path: `${miktexBin};${envPath}`,
    PATH: `${miktexBin};${envPath}`,
  };

  return new Promise((resolve, reject) => {
    const child = spawn(engine, ["-interaction=nonstopmode", file], {
      cwd: dir,
      env,
      windowsHide: true,
    });
    let stdout = "";
    let stderr = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`${engine} timed out`));
    }, 180_000);
    child.stdout.on("data", (d) => {
      stdout += d.toString();
    });
    child.stderr.on("data", (d) => {
      stderr += d.toString();
    });
    child.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: code ?? 1, stdout, stderr });
    });
  });
}
