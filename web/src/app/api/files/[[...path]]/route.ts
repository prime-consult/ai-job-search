import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { workspaceRoot } from "@/lib/config";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ path?: string[] }> },
) {
  try {
    await requireAuth();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parts = (await ctx.params).path || [];
  if (!parts.length) return NextResponse.json({ error: "missing path" }, { status: 400 });
  const rel = parts.join("/");
  if (rel.includes("..")) return NextResponse.json({ error: "invalid path" }, { status: 400 });
  const abs = path.join(workspaceRoot(), rel);
  if (!abs.startsWith(workspaceRoot()) || !fs.existsSync(abs)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const data = fs.readFileSync(abs);
  const ext = path.extname(abs).toLowerCase();
  const type =
    ext === ".pdf"
      ? "application/pdf"
      : ext === ".tex" || ext === ".md" || ext === ".txt"
        ? "text/plain; charset=utf-8"
        : "application/octet-stream";
  return new NextResponse(data, {
    headers: {
      "content-type": type,
      "content-disposition": `inline; filename="${path.basename(abs)}"`,
    },
  });
}
