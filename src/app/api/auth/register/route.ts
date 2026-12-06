import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  hashPassword,
  isValidHandle,
  sanitizeHandle,
  setSessionCookie,
  createSessionToken,
} from "@/lib/auth";
import { getUnreadBadges, hydrateUsers } from "@/lib/queries";
import { eq, or } from "drizzle-orm";

const ACCENTS = [
  "#00D1B2",
  "#0EA5E9",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#10B981",
  "#F59E0B",
];

const registerSchema = z.object({
  displayName: z.string().trim().min(1, "Display name is required").max(50),
  handle: z.string().trim().min(3, "Handle must be at least 3 characters").max(28),
  email: z.string().trim().email("Enter a valid email address").max(120),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
  bio: z.string().trim().max(160).optional(),
});

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const raw = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration data" },
        { status: 400 }
      );
    }

    const handle = sanitizeHandle(parsed.data.handle);
    if (!isValidHandle(handle)) {
      return NextResponse.json(
        {
          error:
            "Handle must be 3–24 characters using only letters, numbers, and underscores.",
        },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();

    const existing = await db
      .select({ id: users.id, handle: users.handle, email: users.email })
      .from(users)
      .where(or(eq(users.handle, handle), eq(users.email, email)))
      .limit(1);

    if (existing[0]) {
      return NextResponse.json(
        {
          error:
            existing[0].handle === handle
              ? `@${handle} is already taken`
              : "That email is already registered",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const accent = ACCENTS[Math.floor(Math.random() * ACCENTS.length)];

    const [created] = await db
      .insert(users)
      .values({
        handle,
        displayName: parsed.data.displayName,
        email,
        passwordHash,
        bio: parsed.data.bio ?? "New to Zeta. Somewhere in Galrton.",
        location: "Galrton, United States",
        avatarAccent: accent,
        verifiedType: "none",
        isDemoNpc: false,
      })
      .returning();

    await setSessionCookie(created.id);
    const map = await hydrateUsers([created.id], created.id);
    const unread = await getUnreadBadges(created.id);

    return NextResponse.json(
      {
        user: map.get(created.id) ?? null,
        token: createSessionToken(created.id),
        unread,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    return NextResponse.json(
      { error: "Unable to create account" },
      { status: 500 }
    );
  }
}
