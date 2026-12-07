import { NextRequest } from "next/server";
import { checkPassword, createSession, SESSION_COOKIE } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api";

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { password?: string };
  if (!body.password || !checkPassword(body.password)) {
    return jsonError("Invalid password", 401);
  }
  const token = await createSession();
  const res = jsonOk({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
