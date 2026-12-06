import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import {
  getSessionUserId,
  isExplicitlyLoggedOut,
  setSessionCookie,
  createSessionToken,
  sanitizeHandle,
} from "@/lib/auth";
import { getUnreadBadges, hydrateUsers } from "@/lib/queries";
import { asc, eq, or } from "drizzle-orm";

export const dynamic = "force-dynamic";

async function buildSessionPayload(userId: number | null) {
  let user = null;
  if (userId !== null) {
    const map = await hydrateUsers([userId], userId);
    user = map.get(userId) ?? null;
  }

  const demoRows = await db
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
    .orderBy(asc(users.id));

  const unread = await getUnreadBadges(userId);
  return { user, unread, switchableAccounts: demoRows, token: userId !== null ? createSessionToken(userId) : null };
}

export async function GET() {
  try {
    await ensureSeeded();
    let userId = await getSessionUserId();

    // If entering the in-game laptop fresh (never explicitly logged out),
    // automatically return the @player_one account and set its signed cookie
    if (userId === null) {
      const loggedOut = await isExplicitlyLoggedOut();
      if (!loggedOut) {
        const [player] = await db
          .select({ id: users.id })
          .from(users)
          .where(eq(users.handle, "player_one"))
          .limit(1);
        if (player) {
          userId = player.id;
          await setSessionCookie(player.id);
        }
      }
    }

    const payload = await buildSessionPayload(userId);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("GET /api/auth/session error:", err);
    return NextResponse.json(
      { error: "Failed to load session" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = (await request.json().catch(() => ({}))) as {
      switchHandle?: string;
    };

    const targetHandle = sanitizeHandle(body.switchHandle || "player_one");
    const [target] = await db
      .select()
      .from(users)
      .where(eq(users.handle, targetHandle))
      .limit(1);

    if (!target) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    // Only allow passwordless quick-switch for seeded in-game demo accounts
    if (!target.isDemoNpc && target.handle !== "player_one") {
      return NextResponse.json(
        { error: "Password required to sign in to custom accounts" },
        { status: 403 }
      );
    }

    await setSessionCookie(target.id);
    const payload = await buildSessionPayload(target.id);
    return NextResponse.json(payload);
  } catch (err) {
    console.error("POST /api/auth/session error:", err);
    return NextResponse.json(
      { error: "Failed to switch session" },
      { status: 500 }
    );
  }
}
