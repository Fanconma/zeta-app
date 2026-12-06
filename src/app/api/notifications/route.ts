import { NextResponse } from "next/server";
import { db } from "@/db";
import { notifications, posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydrateUsers } from "@/lib/queries";
import { and, desc, eq, inArray } from "drizzle-orm";
import type { NotificationView } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ notifications: [], unreadCount: 0 });
    }

    const { searchParams } = new URL(request.url);
    const filter = searchParams.get("filter") || "all";

    const conditions = [eq(notifications.recipientId, viewerId)];
    if (filter === "mentions") {
      conditions.push(inArray(notifications.type, ["mention", "reply", "quote"]));
    }

    const rows = await db
      .select()
      .from(notifications)
      .where(and(...conditions))
      .orderBy(desc(notifications.createdAt))
      .limit(50);

    const actorIds = rows.map((r) => r.actorId);
    const postIds = rows
      .map((r) => r.postId)
      .filter((id): id is number => id !== null);

    const [uMap, postRows] = await Promise.all([
      hydrateUsers(actorIds, viewerId),
      postIds.length > 0
        ? db
            .select({
              id: posts.id,
              content: posts.content,
              mediaUrl: posts.mediaUrl,
            })
            .from(posts)
            .where(inArray(posts.id, postIds))
        : Promise.resolve([]),
    ]);

    const pMap = new Map(postRows.map((p) => [p.id, p]));

    const list: NotificationView[] = [];
    for (const r of rows) {
      const actor = uMap.get(r.actorId);
      if (!actor) continue;
      list.push({
        id: r.id,
        type: r.type as NotificationView["type"],
        isRead: r.isRead,
        createdAt: r.createdAt.toISOString(),
        actor: {
          id: actor.id,
          handle: actor.handle,
          displayName: actor.displayName,
          avatarUrl: actor.avatarUrl,
          avatarAccent: actor.avatarAccent,
          verifiedType: actor.verifiedType,
          isFollowing: actor.isFollowing,
        },
        post: r.postId ? pMap.get(r.postId) ?? null : null,
      });
    }

    const unreadCount = list.filter((n) => !n.isRead).length;
    return NextResponse.json({ notifications: list, unreadCount });
  } catch (err) {
    console.error("GET /api/notifications error:", err);
    return NextResponse.json(
      { error: "Failed to load notifications" },
      { status: 500 }
    );
  }
}

export async function PATCH() {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await db
      .update(notifications)
      .set({ isRead: true })
      .where(
        and(
          eq(notifications.recipientId, viewerId),
          eq(notifications.isRead, false)
        )
      );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("PATCH /api/notifications error:", err);
    return NextResponse.json(
      { error: "Failed to mark notifications read" },
      { status: 500 }
    );
  }
}
