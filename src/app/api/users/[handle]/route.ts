import { NextResponse } from "next/server";
import { db } from "@/db";
import { likes, posts, reposts, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId, sanitizeHandle } from "@/lib/auth";
import { hydratePosts, hydrateUsers } from "@/lib/queries";
import { and, desc, eq, inArray, isNotNull, isNull } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ handle: string }> }
) {
  try {
    await ensureSeeded();
    const { handle: rawHandle } = await context.params;
    const handle = sanitizeHandle(decodeURIComponent(rawHandle));
    const viewerId = await getSessionUserId();

    const [target] = await db
      .select()
      .from(users)
      .where(eq(users.handle, handle))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    const userMap = await hydrateUsers([target.id], viewerId);
    const profile = userMap.get(target.id)!;

    const { searchParams } = new URL(request.url);
    const tab = searchParams.get("tab") || "posts";

    if (tab === "replies") {
      const raw = await db
        .select()
        .from(posts)
        .where(eq(posts.authorId, target.id))
        .orderBy(desc(posts.createdAt))
        .limit(50);
      const hydrated = await hydratePosts(raw, viewerId, undefined, target.id);
      return NextResponse.json({ user: profile, posts: hydrated });
    }

    if (tab === "media") {
      const raw = await db
        .select()
        .from(posts)
        .where(and(eq(posts.authorId, target.id), isNotNull(posts.mediaUrl)))
        .orderBy(desc(posts.createdAt))
        .limit(50);
      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ user: profile, posts: hydrated });
    }

    if (tab === "likes") {
      const likedRows = await db
        .select({ postId: likes.postId })
        .from(likes)
        .where(eq(likes.userId, target.id))
        .orderBy(desc(likes.createdAt))
        .limit(50);
      if (likedRows.length === 0) {
        return NextResponse.json({ user: profile, posts: [] });
      }
      const ids = likedRows.map((l) => l.postId);
      const raw = await db.select().from(posts).where(inArray(posts.id, ids));
      const order = new Map(ids.map((id, i) => [id, i]));
      raw.sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ user: profile, posts: hydrated });
    }

    // Default "posts" tab: own top-level posts + reposts, with pinned post hoisted first
    const ownRaw = await db
      .select()
      .from(posts)
      .where(and(eq(posts.authorId, target.id), isNull(posts.parentPostId)))
      .orderBy(desc(posts.createdAt))
      .limit(50);

    const userReposts = await db
      .select({ postId: reposts.postId, createdAt: reposts.createdAt })
      .from(reposts)
      .where(eq(reposts.userId, target.id))
      .orderBy(desc(reposts.createdAt))
      .limit(20);

    const ownIds = new Set(ownRaw.map((p) => p.id));
    const repostIds = userReposts
      .map((r) => r.postId)
      .filter((id) => !ownIds.has(id));

    const repostedByMap = new Map<number, { handle: string; displayName: string }>();
    let combined = [...ownRaw];

    if (repostIds.length > 0) {
      const extraRaw = await db
        .select()
        .from(posts)
        .where(inArray(posts.id, repostIds));
      for (const ep of extraRaw) {
        repostedByMap.set(ep.id, {
          handle: target.handle,
          displayName: target.displayName,
        });
      }
      combined = [...ownRaw, ...extraRaw].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
    }

    // Hoist pinned post to the top
    if (target.pinnedPostId) {
      const idx = combined.findIndex((p) => p.id === target.pinnedPostId);
      if (idx > 0) {
        const [pinned] = combined.splice(idx, 1);
        combined.unshift(pinned);
      }
    }

    const hydrated = await hydratePosts(
      combined,
      viewerId,
      repostedByMap,
      target.id
    );
    return NextResponse.json({ user: profile, posts: hydrated });
  } catch (err) {
    console.error("GET /api/users/[handle] error:", err);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}
