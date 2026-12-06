import { NextResponse } from "next/server";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydratePosts } from "@/lib/queries";
import { asc, eq, sql } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const viewerId = await getSessionUserId();

    const [target] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    // Increment view counter cleanly
    await db
      .update(posts)
      .set({ baseViews: sql`${posts.baseViews} + 1` })
      .where(eq(posts.id, postId));

    // Walk up ancestor chain (max 6)
    const ancestorsRaw: (typeof posts.$inferSelect)[] = [];
    let currentParentId = target.parentPostId;
    let guard = 0;
    while (currentParentId !== null && guard < 6) {
      const [parent] = await db
        .select()
        .from(posts)
        .where(eq(posts.id, currentParentId))
        .limit(1);
      if (!parent) break;
      ancestorsRaw.unshift(parent);
      currentParentId = parent.parentPostId;
      guard++;
    }

    const repliesRaw = await db
      .select()
      .from(posts)
      .where(eq(posts.parentPostId, postId))
      .orderBy(asc(posts.createdAt))
      .limit(100);

    const [hydratedTarget] = await hydratePosts(
      [{ ...target, baseViews: target.baseViews + 1 }],
      viewerId
    );
    const ancestors = await hydratePosts(ancestorsRaw, viewerId);
    const replies = await hydratePosts(repliesRaw, viewerId);

    return NextResponse.json({
      post: hydratedTarget,
      ancestors,
      replies,
    });
  } catch (err) {
    console.error("GET /api/posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to fetch thread" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const [target] = await db
      .select({ id: posts.id, authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (target.authorId !== viewerId) {
      return NextResponse.json(
        { error: "You can only delete your own posts" },
        { status: 403 }
      );
    }

    // Clear pinned post if needed
    await db
      .update(users)
      .set({ pinnedPostId: null })
      .where(eq(users.pinnedPostId, postId));

    // Delete child replies referencing this post cleanly, and clear quote references
    await db
      .update(posts)
      .set({ quotePostId: null })
      .where(eq(posts.quotePostId, postId));
    await db.delete(posts).where(eq(posts.parentPostId, postId));
    await db.delete(posts).where(eq(posts.id, postId));

    return NextResponse.json({ deletedId: postId });
  } catch (err) {
    console.error("DELETE /api/posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete post" },
      { status: 500 }
    );
  }
}
