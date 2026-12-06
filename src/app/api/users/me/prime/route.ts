import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId } from "@/lib/auth";
import { hydrateUsers } from "@/lib/queries";
import { eq } from "drizzle-orm";

export async function POST() {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const [me] = await db
      .select({ verifiedType: users.verifiedType })
      .from(users)
      .where(eq(users.id, viewerId))
      .limit(1);
    if (me && me.verifiedType !== "gold") {
      await db
        .update(users)
        .set({ verifiedType: me.verifiedType === "teal" ? "none" : "teal" })
        .where(eq(users.id, viewerId));
    }
    const map = await hydrateUsers([viewerId], viewerId);
    return NextResponse.json({ user: map.get(viewerId) ?? null });
  } catch (err) {
    console.error("POST /api/users/me/prime error:", err);
    return NextResponse.json({ error: "Could not update subscription" }, { status: 500 });
  }
}
