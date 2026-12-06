import { NextResponse } from "next/server";
import { db } from "@/db";
import { likes, notifications, posts } from "@/db/schema";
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
        { error: "Sign in to like posts" },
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
      .select({ postId: likes.postId })
      .from(likes)
      .where(and(eq(likes.userId, viewerId), eq(likes.postId, postId)))
      .limit(1);

    let liked = false;
    if (existing) {
      await db
        .delete(likes)
        .where(and(eq(likes.userId, viewerId), eq(likes.postId, postId)));
      liked = false;
    } else {
      await db
        .insert(likes)
        .values({ userId: viewerId, postId })
        .onConflictDoNothing();
      liked = true;

      if (post.authorId !== viewerId) {
        await db.insert(notifications).values({
          recipientId: post.authorId,
          actorId: viewerId,
          type: "like",
          postId,
        });
      }
    }

    const [{ cnt }] = await db
      .select({ cnt: sql<number>`count(*)::int` })
      .from(likes)
      .where(eq(likes.postId, postId));

    return NextResponse.json({ liked, count: cnt });
  } catch (err) {
    console.error("POST /api/posts/[id]/like error:", err);
    return NextResponse.json(
      { error: "Failed to toggle like" },
      { status: 500 }
    );
  }
}
