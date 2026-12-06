import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { getSuggestedUsers, hydrateUsers } from "@/lib/queries";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "1";

    if (all) {
      const rows = await db
        .select({ id: users.id })
        .from(users)
        .orderBy(asc(users.id));
      const ids = rows.map((r) => r.id);
      const map = await hydrateUsers(ids, viewerId);
      const list = ids
        .map((id) => map.get(id))
        .filter((u): u is NonNullable<typeof u> => Boolean(u));
      return NextResponse.json({ users: list });
    }

    const limit = Math.min(10, Math.max(1, Number(searchParams.get("limit") || 4)));
    const suggestions = await getSuggestedUsers(viewerId, limit);
    return NextResponse.json({ users: suggestions });
  } catch (err) {
    console.error("GET /api/users/suggestions error:", err);
    return NextResponse.json(
      { error: "Failed to load suggestions" },
      { status: 500 }
    );
  }
}
