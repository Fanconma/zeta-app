import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { follows, likes, messages, notifications, posts, users } from "@/db/schema";
import { ensureSeeded, resetSeedGuard, seedDatabase } from "@/db/seed";
import { getSessionUserId, sanitizeHandle, setSessionCookie } from "@/lib/auth";
import { createMentionNotifications, hydratePosts } from "@/lib/queries";
import { AMBIENT_POSTS, dmLineFor, pick, replyLineFor } from "@/lib/world";
import { and, desc, eq, inArray, isNull, ne, sql } from "drizzle-orm";

const schema = z.object({
  action: z.enum(["npc_post", "npc_dm", "react", "reset"]).default("npc_post"),
  handle: z.string().trim().max(40).optional(),
  content: z.string().trim().max(280).optional(),
  mediaUrl: z.string().trim().max(500).nullable().optional(),
  postId: z.number().int().positive().optional(),
});

const shuffle = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    const parsed = schema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }
    const { action, handle, content, mediaUrl, postId } = parsed.data;

    if (action === "reset") {
      await seedDatabase(true);
      resetSeedGuard();
      const [player] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.handle, "player_one"))
        .limit(1);
      const token = player ? await setSessionCookie(player.id) : null;
      return NextResponse.json({ ok: true, token });
    }

    if (action === "npc_dm") {
      if (viewerId === null) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const [sender] = await db
        .select({ id: users.id, handle: users.handle, isDemoNpc: users.isDemoNpc })
        .from(users)
        .where(eq(users.handle, sanitizeHandle(handle || "kora_tech")))
        .limit(1);
      if (!sender || sender.id === viewerId || !sender.isDemoNpc) {
        return NextResponse.json({ message: null });
      }
      const [created] = await db
        .insert(messages)
        .values({
          senderId: sender.id,
          recipientId: viewerId,
          content: content || dmLineFor(sender.handle),
        })
        .returning();
      return NextResponse.json({
        message: { ...created, createdAt: created.createdAt.toISOString() },
      });
    }

    if (action === "react") {
      if (viewerId === null || !postId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      const [target] = await db.select().from(posts).where(eq(posts.id, postId)).limit(1);
      if (!target || target.authorId !== viewerId) {
        return NextResponse.json({ likes: 0, reply: null });
      }

      const crowd = await db
        .select({ id: users.id, handle: users.handle })
        .from(users)
        .where(and(eq(users.isDemoNpc, true), ne(users.id, viewerId)));

      const followerRows = await db
        .select({ id: follows.followerId })
        .from(follows)
        .where(eq(follows.followingId, viewerId));
      const followerIds = new Set(followerRows.map((r) => r.id));
      const ordered = [
        ...shuffle(crowd.filter((c) => followerIds.has(c.id))),
        ...shuffle(crowd.filter((c) => !followerIds.has(c.id))),
      ];

      // 1-4 residents like the player's post or comment
      const likers = ordered.slice(0, 1 + Math.floor(Math.random() * 4));
      for (const liker of likers) {
        const res = await db
          .insert(likes)
          .values({ userId: liker.id, postId })
          .onConflictDoNothing()
          .returning();
        if (res.length > 0) {
          await db.insert(notifications).values({
            recipientId: viewerId,
            actorId: liker.id,
            type: "like",
            postId,
          });
        }
      }

      // If this was a comment on an NPC's post, have that post's author clap back!
      let parentAuthor: { id: number; handle: string } | undefined;
      if (target.parentPostId) {
        const [parent] = await db
          .select({ authorId: posts.authorId })
          .from(posts)
          .where(eq(posts.id, target.parentPostId))
          .limit(1);
        if (parent) {
          parentAuthor = crowd.find((c) => c.id === parent.authorId);
        }
      }

      const mentioned = (target.content.match(/@([a-z0-9_]{3,24})/gi) ?? []).map((m) =>
        m.slice(1).toLowerCase()
      );
      const mentionedUser = crowd.find((c) => mentioned.includes(c.handle));
      const replier =
        mentionedUser ??
        parentAuthor ??
        (Math.random() < 0.8 ? pick(ordered.slice(0, 8)) : null);

      let reply = null;
      if (replier) {
        const [created] = await db
          .insert(posts)
          .values({
            authorId: replier.id,
            parentPostId: postId,
            content: replyLineFor(replier.handle),
            baseViews: 25 + Math.floor(Math.random() * 240),
          })
          .returning();
        await db.insert(notifications).values({
          recipientId: viewerId,
          actorId: replier.id,
          type: "reply",
          postId: created.id,
        });
        [reply] = await hydratePosts([created], viewerId);
      }

      const [{ cnt }] = await db
        .select({ cnt: sql<number>`count(*)::int` })
        .from(likes)
        .where(eq(likes.postId, postId));
      return NextResponse.json({ likes: cnt, reply });
    }

    // npc_post: explicit content, or an ambient top-level post / organic comment on a recent post
    let author = handle ? sanitizeHandle(handle) : null;
    let body = content || null;
    let media: string | null = content ? mediaUrl ?? null : null;
    let alt: string | null = null;
    let note: string | null = null;

    if (!body) {
      // 30% chance to drop a fresh NPC comment onto a recent top-level post so threads keep evolving
      if (Math.random() < 0.3) {
        const recentTop = await db
          .select({ id: posts.id, authorId: posts.authorId })
          .from(posts)
          .where(isNull(posts.parentPostId))
          .orderBy(desc(posts.createdAt))
          .limit(12);
        const crowd = await db
          .select({ id: users.id, handle: users.handle })
          .from(users)
          .where(eq(users.isDemoNpc, true));
        if (recentTop.length > 0 && crowd.length > 0) {
          const targetPost = pick(recentTop);
          const candidates = crowd.filter((c) => c.id !== targetPost.authorId);
          const commenter = pick(candidates.length > 0 ? candidates : crowd);
          const [createdReply] = await db
            .insert(posts)
            .values({
              authorId: commenter.id,
              parentPostId: targetPost.id,
              content: replyLineFor(commenter.handle),
              baseViews: 40 + Math.floor(Math.random() * 300),
            })
            .returning();
          if (viewerId && targetPost.authorId === viewerId) {
            await db.insert(notifications).values({
              recipientId: viewerId,
              actorId: commenter.id,
              type: "reply",
              postId: createdReply.id,
            });
          }
          return NextResponse.json({ post: null, replyParentId: targetPost.id });
        }
      }

      const used = await db
        .select({ content: posts.content })
        .from(posts)
        .where(inArray(posts.content, AMBIENT_POSTS.map((a) => a.content)));
      const usedSet = new Set(used.map((u) => u.content));
      const next = shuffle(AMBIENT_POSTS).find((a) => !usedSet.has(a.content));
      if (!next) return NextResponse.json({ post: null });
      author = next.handle;
      body = next.content;
      media = next.media ?? null;
      alt = next.alt ?? null;
      note = next.note ?? null;
    }

    const [npc] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.handle, author || "galrton_pulse"))
      .limit(1);
    if (!npc) return NextResponse.json({ post: null });

    const [created] = await db
      .insert(posts)
      .values({
        authorId: npc.id,
        content: body,
        mediaUrl: media,
        mediaAlt: alt,
        contextNote: note,
        baseViews: 60 + Math.floor(Math.random() * 900),
      })
      .returning();
    await createMentionNotifications(npc.id, created.id, body);
    const [hydrated] = await hydratePosts([created], viewerId);
    return NextResponse.json({ post: hydrated }, { status: 201 });
  } catch (err) {
    console.error("POST /api/game/simulate error:", err);
    return NextResponse.json({ error: "Request failed" }, { status: 500 });
  }
}
