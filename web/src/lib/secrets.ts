import fs from "node:fs";
import path from "node:path";
import { webDataDir } from "./config";

export type AppSecrets = {
  anthropicApiKey?: string;
};

function secretsPath(): string {
  return path.join(webDataDir(), "secrets.json");
}

export function readSecrets(): AppSecrets {
  const p = secretsPath();
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, "utf8")) as AppSecrets;
  } catch {
    return {};
  }
}

export function writeSecrets(patch: AppSecrets): AppSecrets {
  const next = { ...readSecrets(), ...patch };
  // Drop empty strings so "clear" works
  for (const [k, v] of Object.entries(next)) {
    if (typeof v === "string" && !v.trim()) {
      delete (next as Record<string, unknown>)[k];
    }
  }
  fs.mkdirSync(path.dirname(secretsPath()), { recursive: true });
  fs.writeFileSync(secretsPath(), JSON.stringify(next, null, 2), "utf8");
  return next;
}

/** Sync key into .env.local so restarts keep it (never commit this file). */
export function syncAnthropicKeyToEnvLocal(key: string): void {
  const envPath = path.join(process.cwd(), ".env.local");
  const existing = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  const line = `ANTHROPIC_API_KEY=${key.trim()}`;
  let next: string;
  if (/^ANTHROPIC_API_KEY=.*$/m.test(existing)) {
    next = existing.replace(/^ANTHROPIC_API_KEY=.*$/m, line);
  } else {
    next = existing.trimEnd() + (existing.trim() ? "\n" : "") + line + "\n";
  }
  fs.writeFileSync(envPath, next, "utf8");
}
