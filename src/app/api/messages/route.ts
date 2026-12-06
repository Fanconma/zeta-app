import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { messages, users } from "@/db/schema";
import { ensureSeeded } from "@/db/seed";
import { getSessionUserId, sanitizeHandle } from "@/lib/auth";
import { and, asc, desc, eq, inArray, or } from "drizzle-orm";
import type { ConversationSummary, VerifiedType } from "@/lib/types";

export const dynamic = "force-dynamic";

function parseVerified(v: string): VerifiedType {
  return v === "teal" || v === "gold" ? v : "none";
}

const sendSchema = z.object({
  recipientHandle: z.string().trim().min(1).max(40),
  content: z.string().trim().min(1, "Message cannot be empty").max(1000),
});

export async function GET(request: Request) {
  try {
    await ensureSeeded();
    const viewerId = await getSessionUserId();
    if (viewerId === null) {
      return NextResponse.json({ conversations: [], messages: [], partner: null });
    }

    const { searchParams } = new URL(request.url);
    const withParam = searchParams.get("with");

    // Fetch all messages involving viewer to build conversation sidebar
    const allRows = await db
      .select()
      .from(messages)
      .where(
        or(eq(messages.senderId, viewerId), eq(messages.recipientId, viewerId))
      )
      .orderBy(desc(messages.createdAt))
      .limit(300);

    const partnerIdsSet = new Set<number>();
    const lastByPartner = new Map<number, typeof messages.$inferSelect>();
    const unreadByPartner = new Map<number, number>();

    for (const m of allRows) {
      const pid = m.senderId === viewerId ? m.recipientId : m.senderId;
      partnerIdsSet.add(pid);
      if (!lastByPartner.has(pid)) {
        lastByPartner.set(pid, m);
      }
      if (m.recipientId === viewerId && !m.isRead) {
        unreadByPartner.set(pid, (unreadByPartner.get(pid) ?? 0) + 1);
      }
    }

    let activePartner: typeof users.$inferSelect | null = null;
    if (withParam) {
      const handle = sanitizeHandle(withParam);
      const [found] = await db
        .select()
        .from(users)
        .where(eq(users.handle, handle))
        .limit(1);
      if (found && found.id !== viewerId) {
        activePartner = found;
        partnerIdsSet.add(found.id);
      }
    }

    const partnerIds = Array.from(partnerIdsSet);
    const partnerRows =
      partnerIds.length > 0
        ? await db
            .select()
            .from(users)
            .where(inArray(users.id, partnerIds))
        : [];
    const pMap = new Map(partnerRows.map((u) => [u.id, u]));

    const conversations: ConversationSummary[] = [];
    for (const [pid, last] of lastByPartner.entries()) {
      const p = pMap.get(pid);
      if (!p) continue;
      conversations.push({
        partner: {
          id: p.id,
          handle: p.handle,
          displayName: p.displayName,
          avatarUrl: p.avatarUrl,
          avatarAccent: p.avatarAccent,
          verifiedType: parseVerified(p.verifiedType),
          bio: p.bio,
        },
        lastMessage: {
          id: last.id,
          content: last.content,
          senderId: last.senderId,
          createdAt: last.createdAt.toISOString(),
        },
        unreadCount: unreadByPartner.get(pid) ?? 0,
      });
    }

    let thread: {
      id: number;
      senderId: number;
      recipientId: number;
      content: string;
      isRead: boolean;
      createdAt: string;
    }[] = [];

    if (activePartner) {
      // Mark messages from active partner as read
      await db
        .update(messages)
        .set({ isRead: true })
        .where(
          and(
            eq(messages.senderId, activePartner.id),
            eq(messages.recipientId, viewerId),
            eq(messages.isRead, false)
          )
        );

      // Zero out unread in summary
      const targetConv = conversations.find(
        (c) => c.partner.id === activePartner!.id
      );
      if (targetConv) targetConv.unreadCount = 0;

      const threadRows = await db
        .select()
        .from(messages)
        .where(
          or(
            and(
              eq(messages.senderId, viewerId),
              eq(messages.recipientId, activePartner.id)
            ),
            and(
              eq(messages.senderId, activePartner.id),
              eq(messages.recipientId, viewerId)
            )
          )
        )
        .orderBy(asc(messages.createdAt))
        .limit(200);

      thread = threadRows.map((m) => ({
        id: m.id,
        senderId: m.senderId,
        recipientId: m.recipientId,
        content: m.content,
        isRead: m.isRead,
        createdAt: m.createdAt.toISOString(),
      }));
    }

    return NextResponse.json({
      conversations,
      messages: thread,
      partner: activePartner
        ? {
            id: activePartner.id,
            handle: activePartner.handle,
            displayName: activePartner.displayName,
            avatarUrl: activePartner.avatarUrl,
            avatarAccent: activePartner.avatarAccent,
            verifiedType: parseVerified(activePartner.verifiedType),
            bio: activePartner.bio,
          }
        : null,
    });
  } catch (err) {
    console.error("GET /api/messages error:", err);
    return NextResponse.json(
      { error: "Failed to load messages" },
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
        { error: "Sign in to send messages" },
        { status: 401 }
      );
    }

    const raw = await request.json().catch(() => null);
    const parsed = sendSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid message" },
        { status: 400 }
      );
    }

    const handle = sanitizeHandle(parsed.data.recipientHandle);
    const [recipient] = await db
      .select({ id: users.id, handle: users.handle })
      .from(users)
      .where(eq(users.handle, handle))
      .limit(1);

    if (!recipient) {
      return NextResponse.json(
        { error: "Recipient account not found" },
        { status: 404 }
      );
    }

    if (recipient.id === viewerId) {
      return NextResponse.json(
        { error: "You cannot message yourself" },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(messages)
      .values({
        senderId: viewerId,
        recipientId: recipient.id,
        content: parsed.data.content,
      })
      .returning();

    return NextResponse.json(
      {
        message: {
          id: created.id,
          senderId: created.senderId,
          recipientId: created.recipientId,
          content: created.content,
          isRead: created.isRead,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/messages error:", err);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
