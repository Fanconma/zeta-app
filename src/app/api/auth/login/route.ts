import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  setSessionCookie,
  createSessionToken,
  verifyPassword,
  sanitizeHandle,
} from "@/lib/auth";
import { getUnreadBadges, hydrateUsers } from "@/lib/queries";
import { eq, or } from "drizzle-orm";

const loginSchema = z.object({
  identifier: z.string().min(1, "Handle or email is required").max(120),
  password: z.string().min(1, "Password is required").max(128),
});

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const raw = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login data" },
        { status: 400 }
      );
    }

    const rawId = parsed.data.identifier.trim().toLowerCase();
    const cleanHandle = sanitizeHandle(rawId);

    const [found] = await db
      .select()
      .from(users)
      .where(or(eq(users.handle, cleanHandle), eq(users.email, rawId)))
      .limit(1);

    if (!found) {
      return NextResponse.json(
        { error: "Invalid handle/email or password" },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(parsed.data.password, found.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "Invalid handle/email or password" },
        { status: 401 }
      );
    }

    await setSessionCookie(found.id);
    const map = await hydrateUsers([found.id], found.id);
    const unread = await getUnreadBadges(found.id);

    return NextResponse.json({
      user: map.get(found.id) ?? null,
      token: createSessionToken(found.id),
      unread,
    });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in" },
      { status: 500 }
    );
  }
}
