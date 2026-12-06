import React from "react";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId, isExplicitlyLoggedOut } from "@/lib/auth";
import {
  getSuggestedUsers,
  getTopLevelFeed,
  getTrendsWithDynamicCounts,
  getUnreadBadges,
  hydrateUsers,
} from "@/lib/queries";
import { ZetaApp } from "@/components/ZetaApp";
import { asc, eq, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  await ensureSeeded();

  let viewerId = await getSessionUserId();
  if (viewerId === null) {
    const loggedOut = await isExplicitlyLoggedOut();
    if (!loggedOut) {
      const [player] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.handle, "player_one"))
        .limit(1);
      viewerId = player?.id ?? null;
    }
  }

  const [userMap, initialPosts, initialTrends, initialSuggestions, initialUnread, switchable] =
    await Promise.all([
      viewerId !== null
        ? hydrateUsers([viewerId], viewerId)
        : Promise.resolve(new Map()),
      getTopLevelFeed("for-you", viewerId, 40),
      getTrendsWithDynamicCounts(),
      getSuggestedUsers(viewerId, 4),
      getUnreadBadges(viewerId),
      db
        .select({
          id: users.id,
          handle: users.handle,
          displayName: users.displayName,
          avatarUrl: users.avatarUrl,
          avatarAccent: users.avatarAccent,
          verifiedType: users.verifiedType,
        })
        .from(users)
        .where(or(eq(users.handle, "player_one"), eq(users.isDemoNpc, true)))
        .orderBy(asc(users.id)),
    ]);

  const initialUser = viewerId !== null ? userMap.get(viewerId) ?? null : null;

  return (
    <ZetaApp
      initialUser={initialUser}
      initialPosts={initialPosts}
      initialTrends={initialTrends}
      initialSuggestions={initialSuggestions}
      initialUnread={initialUnread}
      initialSwitchable={switchable}
    />
  );
}
