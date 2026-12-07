import { SESSION_COOKIE } from "@/lib/auth";
import { jsonOk } from "@/lib/api";

export async function POST() {
  const res = jsonOk({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
