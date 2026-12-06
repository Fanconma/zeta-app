import { NextResponse } from "next/server";
import { ensureSeeded } from "@/db/seed";
import { getTrendsWithDynamicCounts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureSeeded();
    const list = await getTrendsWithDynamicCounts();
    return NextResponse.json({ trends: list });
  } catch (err) {
    console.error("GET /api/trends error:", err);
    return NextResponse.json(
      { error: "Failed to load trends" },
      { status: 500 }
    );
  }
}
