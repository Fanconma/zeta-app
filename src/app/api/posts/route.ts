import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { bookmarks, notifications, posts } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import {
  createMentionNotifications,
  getTopLevelFeed,
  hydratePosts,
} from "@/lib/queries";
import { and, desc, eq, ilike, inArray, isNotNull, isNull } from "drizzle-orm";

export const dynamic = "force-dynamic";

function isSafeMediaUrl(url: string | null | undefined): boolean {
  if (!url) return true;
  if (url.startsWith("/images/") || url.startsWith("/api/uploads/")) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

const createPostSchema = z.object({
  content: z.string().trim().max(280, "Posts are limited to 280 characters"),
  mediaUrl: z.string().trim().max(500).nullable().optional(),
  mediaAlt: z.string().trim().max(200).nullable().optional(),
  parentPostId: z.number().int().positive().nullable().optional(),
  quotePostId: z.number().int().positive().nullable().optional(),
  pollOptions: z
    .array(z.string().trim().min(1).max(60))
    .min(2)
    .max(4)
    .nullable()
    .optional(),
  pollDurationHours: z.number().int().min(1).max(168).optional(),
});

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    const { searchParams } = new URL(request.url);
    const feed = searchParams.get("feed") || "for-you";
    const q = (searchParams.get("q") || "").trim();
    const tag = (searchParams.get("tag") || "").trim();

    if (feed === "bookmarks") {
      if (viewerId === null) {
        return NextResponse.json({ posts: [] });
      }
      const bmRows = await db
        .select({ postId: bookmarks.postId, createdAt: bookmarks.createdAt })
        .from(bookmarks)
        .where(eq(bookmarks.userId, viewerId))
        .orderBy(desc(bookmarks.createdAt))
        .limit(60);

      if (bmRows.length === 0) return NextResponse.json({ posts: [] });
      const ids = bmRows.map((b) => b.postId);
      const raw = await db.select().from(posts).where(inArray(posts.id, ids));
      const orderMap = new Map(ids.map((id, idx) => [id, idx]));
      raw.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));

      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ posts: hydrated });
    }

    if (tag) {
      const normalized = tag.startsWith("#") ? tag : `#${tag}`;
      const raw = await db
        .select()
        .from(posts)
        .where(ilike(posts.content, `%${normalized}%`))
        .orderBy(desc(posts.createdAt))
        .limit(50);
      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ posts: hydrated });
    }

    if (q) {
      const raw = await db
        .select()
        .from(posts)
        .where(ilike(posts.content, `%${q}%`))
        .orderBy(desc(posts.createdAt))
        .limit(50);
      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ posts: hydrated });
    }

    if (feed === "media") {
      const raw = await db
        .select()
        .from(posts)
        .where(and(isNull(posts.parentPostId), isNotNull(posts.mediaUrl)))
        .orderBy(desc(posts.createdAt))
        .limit(40);
      const hydrated = await hydratePosts(raw, viewerId);
      return NextResponse.json({ posts: hydrated });
    }

    if (feed === "following") {
      if (viewerId === null) {
        return NextResponse.json({ posts: [] });
      }
      const list = await getTopLevelFeed("following", viewerId, 50);
      return NextResponse.json({ posts: list });
    }

    const list = await getTopLevelFeed("for-you", viewerId, 50);
    return NextResponse.json({ posts: list });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json(
      { error: "Failed to load posts" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json(
        { error: "Sign in to create a post" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = createPostSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid post content" },
        { status: 400 }
      );
    }

    const {
      content,
      mediaUrl,
      mediaAlt,
      parentPostId,
      quotePostId,
      pollOptions,
      pollDurationHours,
    } = parsed.data;

    if (!content && !mediaUrl && !quotePostId) {
      return NextResponse.json(
        { error: "Write something or attach an image before posting" },
        { status: 400 }
      );
    }

    if (!isSafeMediaUrl(mediaUrl)) {
      return NextResponse.json(
        { error: "Invalid media URL" },
        { status: 400 }
      );
    }

    let parentAuthorId: number | null = null;
    if (parentPostId) {
      const [parent] = await db
        .select({ id: posts.id, authorId: posts.authorId })
        .from(posts)
        .where(eq(posts.id, parentPostId))
        .limit(1);
      if (!parent) {
        return NextResponse.json(
          { error: "Parent post no longer exists" },
          { status: 404 }
        );
      }
      parentAuthorId = parent.authorId;
    }

    let quoteAuthorId: number | null = null;
    if (quotePostId) {
      const [quoted] = await db
        .select({ id: posts.id, authorId: posts.authorId })
        .from(posts)
        .where(eq(posts.id, quotePostId))
        .limit(1);
      if (!quoted) {
        return NextResponse.json(
          { error: "Quoted post no longer exists" },
          { status: 404 }
        );
      }
      quoteAuthorId = quoted.authorId;
    }

    const serializedPoll =
      pollOptions && pollOptions.length >= 2
        ? JSON.stringify(
            pollOptions.map((label, idx) => ({
              id: `opt${idx + 1}`,
              label,
            }))
          )
        : null;

    const pollEndsAt = serializedPoll
      ? new Date(Date.now() + (pollDurationHours ?? 24) * 60 * 60 * 1000)
      : null;

    const [created] = await db
      .insert(posts)
      .values({
        authorId: viewerId,
        content,
        mediaUrl: mediaUrl || null,
        mediaAlt: mediaAlt || null,
        parentPostId: parentPostId ?? null,
        quotePostId: quotePostId ?? null,
        pollOptions: serializedPoll,
        pollEndsAt,
        baseViews: 1,
      })
      .returning();

    const notifiedUsers: number[] = [];

    if (parentAuthorId && parentAuthorId !== viewerId) {
      await db.insert(notifications).values({
        recipientId: parentAuthorId,
        actorId: viewerId,
        type: "reply",
        postId: created.id,
      });
      notifiedUsers.push(parentAuthorId);
    }

    if (
      quoteAuthorId &&
      quoteAuthorId !== viewerId &&
      !notifiedUsers.includes(quoteAuthorId)
    ) {
      await db.insert(notifications).values({
        recipientId: quoteAuthorId,
        actorId: viewerId,
        type: "quote",
        postId: created.id,
      });
      notifiedUsers.push(quoteAuthorId);
    }

    if (content) {
      await createMentionNotifications(
        viewerId,
        created.id,
        content,
        notifiedUsers
      );
    }

    const [hydrated] = await hydratePosts([created], viewerId);
    return NextResponse.json({ post: hydrated }, { status: 201 });
  } catch (err) {
    console.error("POST /api/posts error:", err);
    return NextResponse.json(
      { error: "Failed to publish post" },
      { status: 500 }
    );
  }
}
