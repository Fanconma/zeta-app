import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydrateUsers } from "@/lib/queries";
import { eq } from "drizzle-orm";

function isSafeImage(url: string | null | undefined): boolean {
  if (!url) return true;
  if (url.startsWith("/images/") || url.startsWith("/api/uploads/")) return true;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1, "Name cannot be empty").max(50),
  bio: z.string().trim().max(160),
  location: z.string().trim().max(60).optional(),
  website: z.string().trim().max(100).optional(),
  avatarUrl: z.string().trim().max(500).nullable().optional(),
  bannerUrl: z.string().trim().max(500).nullable().optional(),
  avatarAccent: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .optional(),
});

export async function PATCH(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = updateProfileSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
        { status: 400 }
      );
    }

    const { displayName, bio, location, website, avatarUrl, bannerUrl, avatarAccent } =
      parsed.data;

    if (!isSafeImage(avatarUrl) || !isSafeImage(bannerUrl)) {
      return NextResponse.json(
        { error: "Invalid image URL" },
        { status: 400 }
      );
    }

    const updateFields: Partial<typeof users.$inferInsert> = {
      displayName,
      bio,
    };
    if (location !== undefined) updateFields.location = location;
    if (website !== undefined) updateFields.website = website;
    if (avatarUrl !== undefined) updateFields.avatarUrl = avatarUrl || null;
    if (bannerUrl !== undefined) updateFields.bannerUrl = bannerUrl || null;
    if (avatarAccent !== undefined) updateFields.avatarAccent = avatarAccent;

    await db.update(users).set(updateFields).where(eq(users.id, viewerId));

    const map = await hydrateUsers([viewerId], viewerId);
    return NextResponse.json({ user: map.get(viewerId) ?? null });
  } catch (err) {
    console.error("PATCH /api/users/me error:", err);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
