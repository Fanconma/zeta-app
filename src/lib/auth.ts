import crypto from "crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const SESSION_COOKIE = "zeta_session";
const LOGGED_OUT_COOKIE = "zeta_logged_out";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30;

function getSessionSecret(): string {
  return (
    process.env.SESSION_SECRET ||
    process.env.DATABASE_URL ||
    "zeta-galrton-session-secret-9921"
  );
}

function sign(payload: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
}

function verifyToken(token: string): number | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(sign(payload));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { uid?: number; exp?: number };
    if (
      typeof decoded.uid !== "number" ||
      typeof decoded.exp !== "number" ||
      decoded.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return decoded.uid;
  } catch {
    return null;
  }
}

export function createSessionToken(userId: number): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    })
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

async function cookieOptions(maxAge: number) {
  const h = await headers();
  const secure = (h.get("x-forwarded-proto") || "").includes("https");
  return {
    httpOnly: true,
    // Embedded frames only receive cookies marked SameSite=None; Secure
    sameSite: secure ? ("none" as const) : ("lax" as const),
    secure,
    path: "/",
    maxAge,
  };
}

export async function setSessionCookie(userId: number): Promise<string> {
  const store = await cookies();
  const token = createSessionToken(userId);
  store.set(SESSION_COOKIE, token, await cookieOptions(SESSION_TTL_SECONDS));
  store.set(LOGGED_OUT_COOKIE, "", await cookieOptions(0));
  return token;
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, "", await cookieOptions(0));
  store.set(LOGGED_OUT_COOKIE, "1", await cookieOptions(SESSION_TTL_SECONDS));
}

export async function isExplicitlyLoggedOut(): Promise<boolean> {
  const h = await headers();
  if (h.get("x-zeta-guest") === "1") return true;
  if (h.get("x-zeta-token")) return false;
  const store = await cookies();
  return store.get(LOGGED_OUT_COOKIE)?.value === "1";
}

export async function getSessionUserId(): Promise<number | null> {
  const h = await headers();
  if (h.get("x-zeta-guest") === "1") return null;
  const store = await cookies();
  // The header token wins: it is what the page itself believes it is signed in as
  const token = h.get("x-zeta-token") || store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const userId = verifyToken(token);
  if (!userId) return null;
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return existing[0]?.id ?? null;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function isValidHandle(handle: string): boolean {
  return /^[a-z0-9_]{3,24}$/.test(handle);
}

export function sanitizeHandle(raw: string): string {
  return raw.trim().replace(/^@+/, "").toLowerCase();
}
