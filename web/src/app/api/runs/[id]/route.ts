import { getRun } from "@/lib/db";
import { jsonError, jsonOk, withAuth } from "@/lib/api";

export async function GET(_: Request, ctx: { params: Promise<{ id: string }> }) {
  return withAuth(async () => {
    const { id } = await ctx.params;
    const run = getRun(id);
    if (!run) return jsonError("Not found", 404);
    return jsonOk({ run });
  });
}
