import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { appPassword, sessionSecret } from "./config";

const COOKIE = "aijs_session";

function secretKey() {
  return new TextEncoder().encode(sessionSecret());
}

export async function createSession(): Promise<string> {
  return new SignJWT({ role: "user" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function verifySessionToken(token: string): Promise<boolean> {
  try {
    await jwtVerify(token, secretKey());
    return true;
  } catch {
    return false;
  }
}

export async function isAuthenticated(): Promise<boolean> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return false;
  return verifySessionToken(token);
}

export async function requireAuth(): Promise<void> {
  if (!(await isAuthenticated())) {
    throw new Error("UNAUTHORIZED");
  }
}

export function checkPassword(password: string): boolean {
  return password === appPassword();
}

export { COOKIE as SESSION_COOKIE };
