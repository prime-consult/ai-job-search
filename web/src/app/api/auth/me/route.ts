import { isAuthenticated } from "@/lib/auth";
import { profileSummary } from "@/lib/workspace";
import { jsonOk } from "@/lib/api";

export async function GET() {
  const authed = await isAuthenticated();
  return jsonOk({ authenticated: authed, profile: authed ? profileSummary() : null });
}
