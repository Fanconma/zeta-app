import { NextResponse } from "next/server";
import { db } from "@/db";
import { notifications, posts, reposts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { and, eq, sql } from "drizzle-orm";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json(
        { error: "Sign in to repost" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const [post] = await db
      .select({ id: posts.id, authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const [existing] = await db
      .select({ postId: reposts.postId })
      .from(reposts)
      .where(and(eq(reposts.userId, viewerId), eq(reposts.postId, postId)))
      .limit(1);

    let reposted = false;
    if (existing) {
      await db
        .delete(reposts)
        .where(and(eq(reposts.userId, viewerId), eq(reposts.postId, postId)));
      reposted = false;
    } else {
      await db
        .insert(reposts)
        .values({ userId: viewerId, postId })
        .onConflictDoNothing();
      reposted = true;

      if (post.authorId !== viewerId) {
        await db.insert(notifications).values({
          recipientId: post.authorId,
          actorId: viewerId,
          type: "repost",
          postId,
        });
      }
    }

    const [{ cnt }] = await db
      .select({ cnt: sql<number>`count(*)::int` })
      .from(reposts)
      .where(eq(reposts.postId, postId));

    return NextResponse.json({ reposted, count: cnt });
  } catch (err) {
    console.error("POST /api/posts/[id]/repost error:", err);
    return NextResponse.json(
      { error: "Failed to toggle repost" },
      { status: 500 }
    );
  }
}
