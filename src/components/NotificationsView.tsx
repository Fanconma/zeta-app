"use client";

import React from "react";
import {
  Heart,
  Repeat2,
  UserPlus,
  MessageCircle,
  AtSign,
  Quote,
  CheckCheck,
} from "lucide-react";
import type { NotificationView, PublicUser } from "@/lib/types";
import { formatRelativeTime } from "@/lib/format";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { useI18n } from "@/lib/i18n/provider";

export function NotificationsView({
  notifications,
  filter,
  loading,
  currentUser,
  onChangeFilter,
  onMarkAllRead,
  onSelectUser,
  onOpenPost,
  onFollowToggle,
  onRequireAuth,
}: {
  notifications: NotificationView[];
  filter: "all" | "mentions";
  loading: boolean;
  currentUser: PublicUser | null;
  onChangeFilter: (f: "all" | "mentions") => void;
  onMarkAllRead: () => void;
  onSelectUser: (handle: string) => void;
  onOpenPost: (postId: number) => void;
  onFollowToggle: (handle: string) => void;
  onRequireAuth: () => void;
}) {
  const { t, tc } = useI18n();
  const hasUnread = notifications.some((n) => !n.isRead);

  return (
    <div>
      <div
        className="sticky top-0 z-20 border-b border-[var(--z-border)] backdrop-blur-md"
        style={{ backgroundColor: "var(--z-bg-translucent)" }}
      >
        <div className="px-4 h-[53px] flex items-center justify-between">
          <h1 className="text-[19px] font-bold tracking-tight">{t("Notifications")}</h1>
          {currentUser && hasUnread && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              {t("Mark all read")}
            </button>
          )}
        </div>
        <div className="flex">
          {(
            [
              { id: "all", label: t("All") },
              { id: "mentions", label: t("Mentions") },
            ] as const
          ).map((t) => {
            const active = filter === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeFilter(t.id)}
                className="flex-1 h-[48px] hover:bg-[var(--z-hover)] transition flex items-center justify-center relative cursor-pointer text-[14px]"
              >
                <span
                  className={
                    active
                      ? "font-bold text-[var(--z-text)]"
                      : "font-medium text-[var(--z-text-muted)]"
                  }
                >
                  {t.label}
                </span>
                {active && (
                  <span className="absolute bottom-0 h-[3.5px] w-16 rounded-full bg-[var(--z-accent)]" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {!currentUser ? (
        <div className="py-16 px-8 text-center">
          <p className="text-xl font-bold">{t("Stay in the loop")}</p>
          <p className="text-sm text-[var(--z-text-muted)] mt-1">
            {t("Sign in to view your likes, reposts, mentions, and new followers.")}
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className="mt-4 px-5 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
          >
            {t("Sign in")}
          </button>
        </div>
      ) : loading ? (
        <div className="p-12 flex justify-center">
          <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="py-16 px-8 text-center">
          <p className="text-xl font-bold">{t("Nothing to see here — yet")}</p>
          <p className="text-sm text-[var(--z-text-muted)] mt-1">
            {filter === "mentions"
              ? t("When citizens mention or reply to you, it will appear right here.")
              : t("Likes, reposts, replies, and follows will show up here.")}
          </p>
        </div>
      ) : (
        <div>
          {notifications.map((n) => {
            const meta = getNotifMeta(n.type);
            return (
              <div
                key={n.id}
                onClick={() => {
                  if (n.post) onOpenPost(n.post.id);
                  else onSelectUser(n.actor.handle);
                }}
                className={`px-4 py-3.5 border-b border-[var(--z-border)] hover:bg-[var(--z-hover)] transition flex gap-3 cursor-pointer ${
                  !n.isRead ? "bg-[var(--z-accent-soft)]/35" : ""
                }`}
              >
                <div className="w-10 flex justify-end pt-0.5 shrink-0">
                  {meta.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectUser(n.actor.handle);
                        }}
                        className="cursor-pointer"
                      >
                        <UserAvatar
                          handle={n.actor.handle}
                          displayName={n.actor.displayName}
                          avatarUrl={n.actor.avatarUrl}
                          accent={n.actor.avatarAccent}
                          size="sm"
                          square={n.actor.verifiedType === "gold"}
                        />
                      </button>
                      {!n.isRead && (
                        <span className="w-2 h-2 rounded-full bg-[var(--z-accent)]" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[12px] text-[var(--z-text-muted)] tabular-nums">
                        {formatRelativeTime(n.createdAt)}
                      </span>
                      {n.type === "follow" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onFollowToggle(n.actor.handle);
                          }}
                          className={`px-3 py-1 rounded-full text-xs font-bold transition cursor-pointer ${
                            n.actor.isFollowing
                              ? "border border-[var(--z-border)] text-[var(--z-text)]"
                              : "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)]"
                          }`}
                        >
                          {n.actor.isFollowing ? t("Following") : t("Follow back")}
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="text-[15px] leading-snug text-[var(--z-text)]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectUser(n.actor.handle);
                      }}
                      className="font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      {n.actor.displayName}
                      <VerifiedBadge type={n.actor.verifiedType} />
                    </button>{" "}
                    <span className="text-[var(--z-text-muted)]">
                      {t(meta.verb)}
                    </span>
                  </p>
                  {n.post && (
                    <p className="mt-1.5 text-[14px] text-[var(--z-text-muted)] line-clamp-2 leading-snug">
                      {tc(n.post.content)}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function getNotifMeta(type: NotificationView["type"]) {
  switch (type) {
    case "like":
      return {
        icon: <Heart className="w-6 h-6 text-[var(--z-like)] fill-current" />,
        verb: "liked your post",
      };
    case "repost":
      return {
        icon: <Repeat2 className="w-6 h-6 text-[var(--z-repost)]" />,
        verb: "reposted your post",
      };
    case "follow":
      return {
        icon: <UserPlus className="w-6 h-6 text-[var(--z-accent)]" />,
        verb: "followed you",
      };
    case "reply":
      return {
        icon: <MessageCircle className="w-6 h-6 text-[var(--z-accent)]" />,
        verb: "replied to your post",
      };
    case "quote":
      return {
        icon: <Quote className="w-5 h-5 text-[var(--z-accent)]" />,
        verb: "quoted your post",
      };
    case "mention":
    default:
      return {
        icon: <AtSign className="w-6 h-6 text-[var(--z-accent)]" />,
        verb: "mentioned you in a post",
      };
  }
}
