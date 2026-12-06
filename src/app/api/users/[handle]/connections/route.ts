import { NextResponse } from "next/server";
import { db } from "@/db";
import { follows, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId, sanitizeHandle } from "@/lib/auth";
import { hydrateUsers } from "@/lib/queries";
import { desc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    await ensureSeeded();
    const { handle: rawHandle } = await context.params;
    const handle = sanitizeHandle(decodeURIComponent(rawHandle));
    const viewerId = await getSessionUserId();

    const [target] = await db
      .select({ id: users.id, displayName: users.displayName, handle: users.handle })
      .from(users)
      .where(eq(users.handle, handle))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const [followerRows, followingRows] = await Promise.all([
      db
        .select({ id: follows.followerId })
        .from(follows)
        .where(eq(follows.followingId, target.id))
        .orderBy(desc(follows.createdAt)),
      db
        .select({ id: follows.followingId })
        .from(follows)
        .where(eq(follows.followerId, target.id))
        .orderBy(desc(follows.createdAt)),
    ]);

    const allIds = [
      ...followerRows.map((r) => r.id),
      ...followingRows.map((r) => r.id),
    ];
    const map = await hydrateUsers(allIds, viewerId);

    return NextResponse.json({
      followers: followerRows
        .map((r) => map.get(r.id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
      following: followingRows
        .map((r) => map.get(r.id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u)),
    });
  } catch (err) {
    console.error("GET /api/users/[handle]/connections error:", err);
    return NextResponse.json(
      { error: "Failed to load connections" },
      { status: 500 }
    );
  }
}
