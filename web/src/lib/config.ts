import path from "node:path";
import fs from "node:fs";

export function workspaceRoot(): string {
  const fromEnv = process.env.WORKSPACE_ROOT?.trim();
  if (fromEnv) return path.resolve(fromEnv);
  // web/ is nested under the repo root
  return path.resolve(process.cwd(), "..");
}

export function webDataDir(): string {
  const dir = path.join(process.cwd(), "data");
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function appPassword(): string {
  return process.env.APP_PASSWORD?.trim() || "changeme";
}

export function sessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || "dev-session-secret-change-me";
}

export function anthropicApiKey(): string | null {
  const fromEnv = process.env.ANTHROPIC_API_KEY?.trim();
  if (fromEnv) return fromEnv;
  // Lazy import avoids circular init with secrets → webDataDir
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { readSecrets } = require("./secrets") as typeof import("./secrets");
    const fromFile = readSecrets().anthropicApiKey?.trim();
    return fromFile || null;
  } catch {
    return null;
  }
}

export function pythonBin(): string {
  return process.env.PYTHON_BIN?.trim() || (process.platform === "win32" ? "python" : "python3");
}
