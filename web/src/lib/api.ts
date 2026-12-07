import { NextResponse } from "next/server";

export function jsonOk(data: unknown, init?: ResponseInit) {
  return NextResponse.json(data, init);
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function withAuth(
  handler: () => Promise<NextResponse>,
): Promise<NextResponse> {
  try {
    const { requireAuth } = await import("./auth");
    await requireAuth();
    return await handler();
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg === "UNAUTHORIZED") return jsonError("Unauthorized", 401);
    return jsonError(msg, 500);
  }
}
