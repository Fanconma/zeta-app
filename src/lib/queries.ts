import { db } from "@/db";
import {
  users,
  posts,
  likes,
  reposts,
  bookmarks,
  follows,
  pollVotes,
  trends,
  notifications,
  messages,
} from "@/db/schema";
import { and, desc, eq, inArray, isNull, ne, sql, asc } from "drizzle-orm";
import type {
  PostView,
  PublicUser,
  PollView,
  QuotedPostView,
  TrendView,
  VerifiedType,
} from "./types";

function parseVerified(v: string): VerifiedType {
  if (v === "teal" || v === "gold") return v;
  return "none";
}

export async function hydrateUsers(
  userIds: number[],
  viewerId: number | null
): Promise<Map<number, PublicUser>> {
  const uniqueIds = Array.from(new Set(userIds));
  const map = new Map<number, PublicUser>();
  if (uniqueIds.length === 0) return map;

  const userRows = await db
    .select()
    .from(users)
    .where(inArray(users.id, uniqueIds));

  const followerCounts = await db
    .select({
      followingId: follows.followingId,
      cnt: sql<number>`count(*)::int`,
    })
    .from(follows)
    .where(inArray(follows.followingId, uniqueIds))
    .groupBy(follows.followingId);

  const followingCounts = await db
    .select({
      followerId: follows.followerId,
      cnt: sql<number>`count(*)::int`,
    })
    .from(follows)
    .where(inArray(follows.followerId, uniqueIds))
    .groupBy(follows.followerId);

  const postCounts = await db
    .select({
      authorId: posts.authorId,
      cnt: sql<number>`count(*)::int`,
    })
    .from(posts)
    .where(inArray(posts.authorId, uniqueIds))
    .groupBy(posts.authorId);

  const viewerFollowingSet = new Set<number>();
  const followsViewerSet = new Set<number>();

  if (viewerId !== null) {
    const vf = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(
        and(
          eq(follows.followerId, viewerId),
          inArray(follows.followingId, uniqueIds)
        )
      );
    for (const r of vf) viewerFollowingSet.add(r.followingId);

    const fv = await db
      .select({ followerId: follows.followerId })
      .from(follows)
      .where(
        and(
          eq(follows.followingId, viewerId),
          inArray(follows.followerId, uniqueIds)
        )
      );
    for (const r of fv) followsViewerSet.add(r.followerId);
  }

  const fMap = new Map(followerCounts.map((r) => [r.followingId, r.cnt]));
  const fgMap = new Map(followingCounts.map((r) => [r.followerId, r.cnt]));
  const pMap = new Map(postCounts.map((r) => [r.authorId, r.cnt]));

  for (const u of userRows) {
    map.set(u.id, {
      id: u.id,
      handle: u.handle,
      displayName: u.displayName,
      bio: u.bio,
      location: u.location,
      website: u.website,
      avatarUrl: u.avatarUrl,
      avatarAccent: u.avatarAccent,
      bannerUrl: u.bannerUrl,
      verifiedType: parseVerified(u.verifiedType),
      isDemoNpc: u.isDemoNpc,
      pinnedPostId: u.pinnedPostId,
      createdAt: u.createdAt.toISOString(),
      followersCount: fMap.get(u.id) ?? 0,
      followingCount: fgMap.get(u.id) ?? 0,
      postsCount: pMap.get(u.id) ?? 0,
      isFollowing: viewerFollowingSet.has(u.id),
      followsYou: followsViewerSet.has(u.id),
    });
  }

  return map;
}

export async function hydratePosts(
  rawPosts: (typeof posts.$inferSelect)[],
  viewerId: number | null,
  repostedByMap?: Map<number, { handle: string; displayName: string }>,
  pinnedForUserId?: number
): Promise<PostView[]> {
  if (rawPosts.length === 0) return [];

  const postIds = rawPosts.map((p) => p.id);
  const authorIds = rawPosts.map((p) => p.authorId);

  // Collect parent and quote IDs
  const parentIds = Array.from(
    new Set(
      rawPosts
        .map((p) => p.parentPostId)
        .filter((id): id is number => id !== null)
    )
  );
  const quoteIds = Array.from(
    new Set(
      rawPosts
        .map((p) => p.quotePostId)
        .filter((id): id is number => id !== null)
    )
  );

  const parentRows =
    parentIds.length > 0
      ? await db
          .select({ id: posts.id, authorId: posts.authorId })
          .from(posts)
          .where(inArray(posts.id, parentIds))
      : [];

  const quoteRows =
    quoteIds.length > 0
      ? await db.select().from(posts).where(inArray(posts.id, quoteIds))
      : [];

  const allUserIds = [
    ...authorIds,
    ...parentRows.map((p) => p.authorId),
    ...quoteRows.map((p) => p.authorId),
  ];

  const usersMap = await hydrateUsers(allUserIds, viewerId);

  const parentAuthorHandleMap = new Map<number, string>();
  for (const pr of parentRows) {
    const au = usersMap.get(pr.authorId);
    if (au) parentAuthorHandleMap.set(pr.id, au.handle);
  }

  const quoteMap = new Map<number, QuotedPostView>();
  for (const qr of quoteRows) {
    const au = usersMap.get(qr.authorId);
    if (au) {
      quoteMap.set(qr.id, {
        id: qr.id,
        content: qr.content,
        mediaUrl: qr.mediaUrl,
        mediaAlt: qr.mediaAlt,
        createdAt: qr.createdAt.toISOString(),
        author: {
          id: au.id,
          handle: au.handle,
          displayName: au.displayName,
          avatarUrl: au.avatarUrl,
          avatarAccent: au.avatarAccent,
          verifiedType: au.verifiedType,
        },
      });
    }
  }

  // Batch counts
  const [likeCounts, repostCounts, bookmarkCounts, replyCounts, voteRows] =
    await Promise.all([
      db
        .select({ postId: likes.postId, cnt: sql<number>`count(*)::int` })
        .from(likes)
        .where(inArray(likes.postId, postIds))
        .groupBy(likes.postId),
      db
        .select({ postId: reposts.postId, cnt: sql<number>`count(*)::int` })
        .from(reposts)
        .where(inArray(reposts.postId, postIds))
        .groupBy(reposts.postId),
      db
        .select({ postId: bookmarks.postId, cnt: sql<number>`count(*)::int` })
        .from(bookmarks)
        .where(inArray(bookmarks.postId, postIds))
        .groupBy(bookmarks.postId),
      db
        .select({
          parentPostId: posts.parentPostId,
          cnt: sql<number>`count(*)::int`,
        })
        .from(posts)
        .where(inArray(posts.parentPostId, postIds))
        .groupBy(posts.parentPostId),
      db
        .select({
          postId: pollVotes.postId,
          optionId: pollVotes.optionId,
          userId: pollVotes.userId,
        })
        .from(pollVotes)
        .where(inArray(pollVotes.postId, postIds)),
    ]);

  const likedSet = new Set<number>();
  const repostedSet = new Set<number>();
  const bookmarkedSet = new Set<number>();

  if (viewerId !== null) {
    const [vl, vr, vb] = await Promise.all([
      db
        .select({ postId: likes.postId })
        .from(likes)
        .where(and(eq(likes.userId, viewerId), inArray(likes.postId, postIds))),
      db
        .select({ postId: reposts.postId })
        .from(reposts)
        .where(
          and(eq(reposts.userId, viewerId), inArray(reposts.postId, postIds))
        ),
      db
        .select({ postId: bookmarks.postId })
        .from(bookmarks)
        .where(
          and(
            eq(bookmarks.userId, viewerId),
            inArray(bookmarks.postId, postIds)
          )
        ),
    ]);
    for (const r of vl) likedSet.add(r.postId);
    for (const r of vr) repostedSet.add(r.postId);
    for (const r of vb) bookmarkedSet.add(r.postId);
  }

  const lMap = new Map(likeCounts.map((r) => [r.postId, r.cnt]));
  const rMap = new Map(repostCounts.map((r) => [r.postId, r.cnt]));
  const bMap = new Map(bookmarkCounts.map((r) => [r.postId, r.cnt]));
  const repMap = new Map(
    replyCounts
      .filter((r): r is { parentPostId: number; cnt: number } => r.parentPostId !== null)
      .map((r) => [r.parentPostId, r.cnt])
  );

  const votesByPost = new Map<
    number,
    { counts: Map<string, number>; total: number; viewerOption: string | null }
  >();
  for (const v of voteRows) {
    let entry = votesByPost.get(v.postId);
    if (!entry) {
      entry = { counts: new Map(), total: 0, viewerOption: null };
      votesByPost.set(v.postId, entry);
    }
    entry.counts.set(v.optionId, (entry.counts.get(v.optionId) ?? 0) + 1);
    entry.total += 1;
    if (viewerId !== null && v.userId === viewerId) {
      entry.viewerOption = v.optionId;
    }
  }

  const result: PostView[] = [];
  for (const p of rawPosts) {
    const author = usersMap.get(p.authorId);
    if (!author) continue;

    let poll: PollView | null = null;
    if (p.pollOptions) {
      try {
        const parsed = JSON.parse(p.pollOptions) as { id: string; label: string }[];
        if (Array.isArray(parsed) && parsed.length >= 2) {
          const stats = votesByPost.get(p.id);
          const total = stats?.total ?? 0;
          const isEnded = p.pollEndsAt ? p.pollEndsAt.getTime() < Date.now() : false;
          poll = {
            options: parsed.map((opt) => {
              const votes = stats?.counts.get(opt.id) ?? 0;
              return {
                id: opt.id,
                label: opt.label,
                votes,
                percentage: total > 0 ? Math.round((votes / total) * 100) : 0,
              };
            }),
            totalVotes: total,
            votedOptionId: stats?.viewerOption ?? null,
            endsAt: p.pollEndsAt ? p.pollEndsAt.toISOString() : null,
            isEnded,
          };
        }
      } catch {
        poll = null;
      }
    }

    result.push({
      id: p.id,
      authorId: p.authorId,
      content: p.content,
      mediaUrl: p.mediaUrl,
      mediaAlt: p.mediaAlt,
      parentPostId: p.parentPostId,
      parentAuthorHandle: p.parentPostId
        ? parentAuthorHandleMap.get(p.parentPostId) ?? null
        : null,
      quotePostId: p.quotePostId,
      quotedPost: p.quotePostId ? quoteMap.get(p.quotePostId) ?? null : null,
      contextNote: p.contextNote,
      poll,
      isPromoted: p.isPromoted,
      isPinned:
        pinnedForUserId !== undefined &&
        author.id === pinnedForUserId &&
        author.pinnedPostId === p.id,
      createdAt: p.createdAt.toISOString(),
      author: {
        id: author.id,
        handle: author.handle,
        displayName: author.displayName,
        bio: author.bio,
        avatarUrl: author.avatarUrl,
        avatarAccent: author.avatarAccent,
        verifiedType: author.verifiedType,
        followersCount: author.followersCount,
        followingCount: author.followingCount,
        isFollowing: author.isFollowing,
      },
      repostedBy: repostedByMap?.get(p.id) ?? null,
      counts: {
        replies: repMap.get(p.id) ?? 0,
        reposts: rMap.get(p.id) ?? 0,
        likes: lMap.get(p.id) ?? 0,
        bookmarks: bMap.get(p.id) ?? 0,
        views: p.baseViews + (lMap.get(p.id) ?? 0) * 11 + (rMap.get(p.id) ?? 0) * 23,
      },
      viewer: {
        liked: likedSet.has(p.id),
        reposted: repostedSet.has(p.id),
        bookmarked: bookmarkedSet.has(p.id),
      },
    });
  }

  return result;
}

export async function getTrendsWithDynamicCounts(): Promise<TrendView[]> {
  const trendRows = await db
    .select()
    .from(trends)
    .orderBy(asc(trends.sortOrder), desc(trends.baseVolume));

  const allPosts = await db
    .select({ content: posts.content })
    .from(posts);

  // Also capture new user-created hashtags
  const tagCounts = new Map<string, number>();
  for (const row of allPosts) {
    const matches = row.content.match(/#[A-Za-z0-9_]+/g);
    if (!matches) continue;
    const seen = new Set<string>();
    for (const m of matches) {
      const lower = m.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      tagCounts.set(lower, (tagCounts.get(lower) ?? 0) + 1);
    }
  }

  const list: TrendView[] = trendRows.map((t) => ({
    id: t.id,
    tag: t.tag,
    category: t.category,
    description: t.description,
    postCount: t.baseVolume + (tagCounts.get(t.tag.toLowerCase()) ?? 0),
  }));

  // Surface any novel hashtag posted by user if not already seeded
  const seededLower = new Set(trendRows.map((t) => t.tag.toLowerCase()));
  let synthId = 1000;
  for (const [lower, cnt] of tagCounts.entries()) {
    if (!seededLower.has(lower) && cnt >= 1) {
      // Find original casing
      let original = lower;
      for (const row of allPosts) {
        const m = row.content.match(new RegExp(lower, "i"));
        if (m) {
          original = m[0];
          break;
        }
      }
      list.push({
        id: synthId++,
        tag: original,
        category: "Community · Rising",
        description: "New conversation sparking across Galrton.",
        postCount: cnt,
      });
    }
  }

  return list;
}

export async function getSuggestedUsers(
  viewerId: number | null,
  limit = 4
): Promise<PublicUser[]> {
  const followedIds = new Set<number>();
  if (viewerId !== null) {
    followedIds.add(viewerId);
    const vf = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, viewerId));
    for (const r of vf) followedIds.add(r.followingId);
  }

  const allUserIds = await db
    .select({ id: users.id })
    .from(users)
    .orderBy(asc(users.id));

  const candidateIds = allUserIds
    .map((u) => u.id)
    .filter((id) => !followedIds.has(id))
    .slice(0, limit);

  if (candidateIds.length === 0) {
    const fallbackIds = allUserIds
      .map((u) => u.id)
      .filter((id) => id !== viewerId)
      .slice(0, limit);
    const map = await hydrateUsers(fallbackIds, viewerId);
    return fallbackIds
      .map((id) => map.get(id))
      .filter((u): u is PublicUser => Boolean(u));
  }

  const map = await hydrateUsers(candidateIds, viewerId);
  return candidateIds
    .map((id) => map.get(id))
    .filter((u): u is PublicUser => Boolean(u));
}

export async function getUnreadBadges(viewerId: number | null): Promise<{
  notifications: number;
  messages: number;
}> {
  if (viewerId === null) return { notifications: 0, messages: 0 };
  const [[nRow], [mRow]] = await Promise.all([
    db
      .select({ cnt: sql<number>`count(*)::int` })
      .from(notifications)
      .where(
        and(
          eq(notifications.recipientId, viewerId),
          eq(notifications.isRead, false)
        )
      ),
    db
      .select({ cnt: sql<number>`count(*)::int` })
      .from(messages)
      .where(
        and(eq(messages.recipientId, viewerId), eq(messages.isRead, false))
      ),
  ]);
  return {
    notifications: nRow?.cnt ?? 0,
    messages: mRow?.cnt ?? 0,
  };
}

export async function createMentionNotifications(
  authorId: number,
  postId: number,
  content: string,
  excludeUserIds: number[] = []
): Promise<void> {
  const matches = content.match(/@([a-zA-Z0-9_]{3,24})/g);
  if (!matches) return;
  const handles = Array.from(
    new Set(matches.map((m) => m.slice(1).toLowerCase()))
  );
  if (handles.length === 0) return;

  const mentionedUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(and(inArray(users.handle, handles), ne(users.id, authorId)));

  const excluded = new Set(excludeUserIds);
  const toInsert = mentionedUsers
    .filter((u) => !excluded.has(u.id))
    .map((u) => ({
      recipientId: u.id,
      actorId: authorId,
      type: "mention",
      postId,
    }));

  if (toInsert.length > 0) {
    await db.insert(notifications).values(toInsert);
  }
}

export async function getTopLevelFeed(
  mode: "for-you" | "following",
  viewerId: number | null,
  limit = 40
): Promise<PostView[]> {
  if (mode === "following" && viewerId !== null) {
    const vf = await db
      .select({ followingId: follows.followingId })
      .from(follows)
      .where(eq(follows.followerId, viewerId));
    const allowedIds = [viewerId, ...vf.map((r) => r.followingId)];

    const directPosts = await db
      .select()
      .from(posts)
      .where(
        and(isNull(posts.parentPostId), inArray(posts.authorId, allowedIds))
      )
      .orderBy(desc(posts.createdAt))
      .limit(limit);

    // Also include recent reposts from followed accounts
    const recentReposts = await db
      .select({
        postId: reposts.postId,
        userId: reposts.userId,
        createdAt: reposts.createdAt,
      })
      .from(reposts)
      .where(inArray(reposts.userId, allowedIds))
      .orderBy(desc(reposts.createdAt))
      .limit(15);

    const existingIds = new Set(directPosts.map((p) => p.id));
    const extraPostIds = recentReposts
      .map((r) => r.postId)
      .filter((id) => !existingIds.has(id));

    const repostedByMap = new Map<number, { handle: string; displayName: string }>();
    let combined = [...directPosts];

    if (extraPostIds.length > 0) {
      const extraPosts = await db
        .select()
        .from(posts)
        .where(
          and(inArray(posts.id, extraPostIds), isNull(posts.parentPostId))
        );
      const reposterUsers = await db
        .select({
          id: users.id,
          handle: users.handle,
          displayName: users.displayName,
        })
        .from(users)
        .where(
          inArray(
            users.id,
            recentReposts.map((r) => r.userId)
          )
        );
      const repUserMap = new Map(reposterUsers.map((u) => [u.id, u]));
      for (const rr of recentReposts) {
        if (!repostedByMap.has(rr.postId)) {
          const u = repUserMap.get(rr.userId);
          if (u) repostedByMap.set(rr.postId, { handle: u.handle, displayName: u.displayName });
        }
      }
      combined = [...directPosts, ...extraPosts].sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
      );
    }

    return hydratePosts(combined.slice(0, limit), viewerId, repostedByMap);
  }

  // "For you" feed: all top-level posts sorted chronologically (newest first)
  const raw = await db
    .select()
    .from(posts)
    .where(isNull(posts.parentPostId))
    .orderBy(desc(posts.createdAt))
    .limit(limit);

  return hydratePosts(raw, viewerId);
}
