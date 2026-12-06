import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { pollVotes, posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydratePosts } from "@/lib/queries";
import { eq } from "drizzle-orm";

const voteSchema = z.object({
  optionId: z.string().min(1).max(32),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json(
        { error: "Sign in to vote in polls" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const postId = Number(id);
    if (!Number.isInteger(postId) || postId <= 0) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    const raw = await request.json().catch(() => null);
    const parsed = voteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid poll option" }, { status: 400 });
    }

    const [post] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!post || !post.pollOptions) {
      return NextResponse.json({ error: "Poll not found" }, { status: 404 });
    }

    if (post.pollEndsAt && post.pollEndsAt.getTime() < Date.now()) {
      return NextResponse.json({ error: "This poll has ended" }, { status: 400 });
    }

    const options = JSON.parse(post.pollOptions) as { id: string; label: string }[];
    if (!options.some((o) => o.id === parsed.data.optionId)) {
      return NextResponse.json({ error: "Unknown poll option" }, { status: 400 });
    }

    await db
      .insert(pollVotes)
      .values({
        userId: viewerId,
        postId,
        optionId: parsed.data.optionId,
      })
      .onConflictDoUpdate({
        target: [pollVotes.userId, pollVotes.postId],
        set: { optionId: parsed.data.optionId },
      });

    const [hydrated] = await hydratePosts([post], viewerId);
    return NextResponse.json({ poll: hydrated?.poll ?? null });
  } catch (err) {
    console.error("POST /api/posts/[id]/vote error:", err);
    return NextResponse.json(
      { error: "Failed to record vote" },
      { status: 500 }
    );
  }
}
