import { NextResponse } from "next/server";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { eq } from "drizzle-orm";

export async function POST(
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

    const [post] = await db
      .select({ id: posts.id, authorId: posts.authorId })
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post || post.authorId !== viewerId) {
      return NextResponse.json(
        { error: "You can only pin your own posts" },
        { status: 403 }
      );
    }

    const [me] = await db
      .select({ pinnedPostId: users.pinnedPostId })
      .from(users)
      .where(eq(users.id, viewerId))
      .limit(1);

    const nextPinned = me?.pinnedPostId === postId ? null : postId;
    await db
      .update(users)
      .set({ pinnedPostId: nextPinned })
      .where(eq(users.id, viewerId));

    return NextResponse.json({ pinnedPostId: nextPinned });
  } catch (err) {
    console.error("POST /api/posts/[id]/pin error:", err);
    return NextResponse.json(
      { error: "Failed to toggle pin" },
      { status: 500 }
    );
  }
}
