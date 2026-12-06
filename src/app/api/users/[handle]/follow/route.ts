import { NextResponse } from "next/server";
import { db } from "@/db";
import { follows, notifications, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId, sanitizeHandle } from "@/lib/auth";
import { and, eq, sql } from "drizzle-orm";

export async function POST(
  _request: Request,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json(
        { error: "Sign in to follow accounts" },
        { status: 401 }
      );
    }

    const { handle: rawHandle } = await context.params;
    const handle = sanitizeHandle(decodeURIComponent(rawHandle));

    const [target] = await db
      .select({ id: users.id, handle: users.handle })
      .from(users)
      .where(eq(users.handle, handle))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (target.id === viewerId) {
      return NextResponse.json(
        { error: "You cannot follow yourself" },
        { status: 400 }
      );
    }

    const [existing] = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(
        and(eq(follows.followerId, viewerId), eq(follows.followingId, target.id))
      )
      .limit(1);

    let following = false;
    if (existing) {
      await db
        .delete(follows)
        .where(
          and(
            eq(follows.followerId, viewerId),
            eq(follows.followingId, target.id)
          )
        );
      following = false;
    } else {
      await db
        .insert(follows)
        .values({ followerId: viewerId, followingId: target.id })
        .onConflictDoNothing();
      following = true;

      await db.insert(notifications).values({
        recipientId: target.id,
        actorId: viewerId,
        type: "follow",
      });
    }

    const [{ followersCount }] = await db
      .select({ followersCount: sql<number>`count(*)::int` })
      .from(follows)
      .where(eq(follows.followingId, target.id));

    return NextResponse.json({
      handle: target.handle,
      following,
      followersCount,
    });
  } catch (err) {
    console.error("POST /api/users/[handle]/follow error:", err);
    return NextResponse.json(
      { error: "Failed to toggle follow" },
      { status: 500 }
    );
  }
}
