import { NextRequest, NextResponse } from "next/server";
import { anthropicApiKey } from "@/lib/config";
import { readSecrets, syncAnthropicKeyToEnvLocal, writeSecrets } from "@/lib/secrets";

export const runtime = "nodejs";

function maskKey(key: string | null): { configured: boolean; hint: string | null } {
  if (!key) return { configured: false, hint: null };
  const hint = key.length <= 12 ? "••••" : `${key.slice(0, 7)}…${key.slice(-4)}`;
  return { configured: true, hint };
}

export async function GET() {
  const key = anthropicApiKey();
  return NextResponse.json({
    anthropic: maskKey(key),
    source: process.env.ANTHROPIC_API_KEY?.trim()
      ? "env"
      : readSecrets().anthropicApiKey?.trim()
        ? "secrets"
        : "none",
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { anthropicApiKey?: string };
  const key = (body.anthropicApiKey || "").trim();
  if (!key) {
    return NextResponse.json({ error: "anthropicApiKey is required" }, { status: 400 });
  }
  if (!key.startsWith("sk-ant-")) {
    return NextResponse.json(
      { error: "Key should look like an Anthropic API key (sk-ant-…)" },
      { status: 400 },
    );
  }
  writeSecrets({ anthropicApiKey: key });
  syncAnthropicKeyToEnvLocal(key);
  // Make the key available to this process without restart
  process.env.ANTHROPIC_API_KEY = key;
  return NextResponse.json({ ok: true, anthropic: maskKey(key), source: "secrets" });
}
