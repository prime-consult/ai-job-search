import { NextRequest } from "next/server";
import { appendTrackerRow, readTrackerRows } from "@/lib/workspace";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function GET() {
  return withAuth(async () => jsonOk({ rows: readTrackerRows() }));
}

export async function POST(req: NextRequest) {
  return withAuth(async () => {
    const body = (await req.json()) as Record<string, string>;
    if (!body.company || !body.role) return jsonError("company and role required");
    appendTrackerRow({
      date: body.date || new Date().toISOString().slice(0, 10),
      company: body.company,
      role: body.role,
      status: body.status || "applied",
      notes: body.notes || "",
      source: body.source || "",
      fit_rating: body.fit_rating || "",
    });
    return jsonOk({ rows: readTrackerRows() });
  });
}
