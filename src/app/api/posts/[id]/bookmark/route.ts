import { NextResponse } from "next/server";
import { db } from "@/db";
import { bookmarks, posts } from "@/db/schema";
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
        { error: "Sign in to bookmark posts" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const [post] = await db
      .select({ id: posts.id })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const [existing] = await db
      .select({ postId: bookmarks.postId })
      .from(bookmarks)
      .where(and(eq(bookmarks.userId, viewerId), eq(bookmarks.postId, postId)))
      .limit(1);

    let bookmarked = false;
    if (existing) {
      await db
        .delete(bookmarks)
        .where(
          and(eq(bookmarks.userId, viewerId), eq(bookmarks.postId, postId))
        );
      bookmarked = false;
    } else {
      await db
        .insert(bookmarks)
        .values({ userId: viewerId, postId })
        .onConflictDoNothing();
      bookmarked = true;
    }

    const [{ cnt }] = await db
      .select({ cnt: sql<number>`count(*)::int` })
      .from(bookmarks)
      .where(eq(bookmarks.postId, postId));

    return NextResponse.json({ bookmarked, count: cnt });
  } catch (err) {
    console.error("POST /api/posts/[id]/bookmark error:", err);
    return NextResponse.json(
      { error: "Failed to toggle bookmark" },
      { status: 500 }
    );
  }
}
