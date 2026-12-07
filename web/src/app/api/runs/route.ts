import { listRuns } from "@/lib/db";
import { jsonOk, withAuth } from "@/lib/api";

export async function GET() {
  return withAuth(async () => jsonOk({ runs: listRuns() }));
}
