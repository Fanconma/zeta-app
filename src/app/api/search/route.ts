import { NextResponse } from "next/server";
import { db } from "@/db";
import { posts, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydratePosts, hydrateUsers } from "@/lib/queries";
import { desc, ilike, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();

    if (!q) {
      return NextResponse.json({ users: [], posts: [] });
    }

    const pattern = `%${q.replace(/^@/, "")}%`;
    const postPattern = `%${q}%`;

    const [matchedUsers, matchedPosts] = await Promise.all([
      db
        .select({ id: users.id })
        .from(users)
        .where(
          or(
            ilike(users.handle, pattern),
            ilike(users.displayName, pattern),
            ilike(users.bio, pattern)
          )
        )
        .limit(15),
      db
        .select()
        .from(posts)
        .where(ilike(posts.content, postPattern))
        .orderBy(desc(posts.createdAt))
        .limit(40),
    ]);

    const userIds = matchedUsers.map((u) => u.id);
    const uMap = await hydrateUsers(userIds, viewerId);
    const hydratedUsers = userIds
      .map((id) => uMap.get(id))
      .filter((u): u is NonNullable<typeof u> => Boolean(u));

    const hydratedPosts = await hydratePosts(matchedPosts, viewerId);

    return NextResponse.json({
      users: hydratedUsers,
      posts: hydratedPosts,
    });
  } catch (err) {
    console.error("GET /api/search error:", err);
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
