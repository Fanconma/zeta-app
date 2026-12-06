"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Link2,
  Mail,
  MapPin,
} from "lucide-react";
import type { PostView, PublicUser } from "@/lib/types";
import { formatCompactNumber, formatJoinedDate } from "@/lib/format";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { PostCard, type PostActionHandlers } from "./PostCard";
import { RichText } from "./RichText";
import { useI18n } from "@/lib/i18n/provider";

export type ProfileTab = "posts" | "replies" | "media" | "likes";

export function ProfileView({
  profile,
  posts,
  tab,
  loading,
  currentUser,
  handlers,
  onChangeTab,
  onBack,
  onEditProfile,
  onOpenConnections,
}: {
  profile: PublicUser | null;
  posts: PostView[];
  tab: ProfileTab;
  loading: boolean;
  currentUser: PublicUser | null;
  handlers: PostActionHandlers;
  onChangeTab: (tab: ProfileTab) => void;
  onBack: () => void;
  onEditProfile: () => void;
  onOpenConnections: (handle: string, initial: "followers" | "following") => void;
}) {
  const { t, tc } = useI18n();
  const [hoverUnfollow, setHoverUnfollow] = useState(false);

  const isOwn = Boolean(currentUser && profile && currentUser.id === profile.id);

  return (
    <div>
      {/* Sticky header */}
      <div
        className="sticky top-0 z-20 px-4 h-[53px] flex items-center gap-6 border-b border-[var(--z-border)] backdrop-blur-md"
        style={{ backgroundColor: "var(--z-bg-translucent)" }}
      >
        <button
          type="button"
          onClick={onBack}
          className="w-9 h-9 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--z-hover-strong)] transition cursor-pointer"
          aria-label={t("Go back")}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="flex items-center gap-1">
            <h1 className="text-[18px] font-bold leading-5 truncate">
              {profile ? profile.displayName : t("Profile")}
            </h1>
            {profile && <VerifiedBadge type={profile.verifiedType} />}
          </div>
          {profile && (
            <p className="text-[12px] text-[var(--z-text-muted)] tabular-nums">
              {formatCompactNumber(profile.postsCount)}{" "}
              {profile.postsCount === 1 ? "post" : "posts"}
            </p>
          )}
        </div>
      </div>

      {loading && !profile ? (
        <div className="p-12 flex justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
        </div>
      ) : !profile ? (
        <div className="p-12 text-center">
          <p className="text-xl font-bold">{t("This account doesn't exist")}</p>
          <p className="text-sm text-[var(--z-text-muted)] mt-1">
            {t("Try searching for another citizen in Galrton.")}
          </p>
        </div>
      ) : (
        <>
          {/* Header Banner (3:1 ratio) */}
          <div
            className="w-full aspect-[3/1] max-h-[200px] relative overflow-hidden bg-[var(--z-surface)]"
            style={
              !profile.bannerUrl
                ? {
                    background: `linear-gradient(120deg, ${profile.avatarAccent}55 0%, var(--z-surface) 55%, ${profile.avatarAccent}22 100%)`,
                  }
                : undefined
            }
          >
            {profile.bannerUrl && (
              <img
                src={profile.bannerUrl}
                alt={`${profile.displayName} banner`}
                className="w-full h-full object-cover block cursor-pointer"
                onClick={() =>
                  handlers.onOpenImage(
                    profile.bannerUrl!,
                    `${profile.displayName}'s header banner`
                  )
                }
              />
            )}
          </div>

          {/* Avatar + Action Row */}
          <div className="px-4 pb-3">
            <div className="flex items-end justify-between -mt-14 sm:-mt-16 mb-3 relative z-10">
              <div
                onClick={() => {
                  if (profile.avatarUrl) {
                    handlers.onOpenImage(profile.avatarUrl, profile.displayName);
                  }
                }}
                className={`rounded-full p-1 bg-[var(--z-bg)] ${
                  profile.avatarUrl ? "cursor-pointer" : ""
                }`}
              >
                <UserAvatar
                  handle={profile.handle}
                  displayName={profile.displayName}
                  avatarUrl={profile.avatarUrl}
                  accent={profile.avatarAccent}
                  size="xl"
                  square={profile.verifiedType === "gold"}
                />
              </div>

              <div className="flex items-center gap-2 pb-1">
                {isOwn ? (
                  <button
                    type="button"
                    onClick={onEditProfile}
                    className="px-4 py-1.5 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] font-bold text-[14px] text-[var(--z-text)] transition cursor-pointer"
                  >
                    {t("Edit profile")}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handlers.onMessageUser(profile.handle)}
                      title={`Message @${profile.handle}`}
                      aria-label={`Message @${profile.handle}`}
                      className="w-9 h-9 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] flex items-center justify-center transition cursor-pointer"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onMouseEnter={() => setHoverUnfollow(true)}
                      onMouseLeave={() => setHoverUnfollow(false)}
                      onClick={() => handlers.onFollowToggle(profile.handle)}
                      className={`min-w-[104px] px-4 py-1.5 rounded-full font-bold text-[14px] transition cursor-pointer ${
                        profile.isFollowing
                          ? hoverUnfollow
                            ? "border border-[var(--z-danger)]/60 bg-[var(--z-danger)]/10 text-[var(--z-danger)]"
                            : "border border-[var(--z-border)] text-[var(--z-text)]"
                          : "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] hover:opacity-90"
                      }`}
                    >
                      {profile.isFollowing
                        ? hoverUnfollow
                          ? t("Unfollow")
                          : "Following"
                        : t("Follow")}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Name & Handle */}
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-[20px] font-extrabold leading-6 tracking-tight">
                  {profile.displayName}
                </h2>
                <VerifiedBadge type={profile.verifiedType} size="md" />
              </div>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[14px] text-[var(--z-text-muted)]">
                  @{profile.handle}
                </span>
                {profile.followsYou && !isOwn && (
                  <span className="px-1.5 py-0.5 rounded bg-[var(--z-surface-elevated)] text-[11px] font-medium text-[var(--z-text-muted)]">
                    {t("Follows you")}
                  </span>
                )}
              </div>
            </div>

            {/* Bio */}
            {profile.bio && (
              <RichText
                text={tc(profile.bio)}
                onSelectTag={handlers.onSelectTag}
                onSelectUser={handlers.onSelectUser}
                className="mt-3 text-[15px] leading-[1.4] text-[var(--z-text)]"
              />
            )}

            {/* Metadata row */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[var(--z-text-muted)]">
              {profile.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {tc(profile.location)}
                </span>
              )}
              {profile.website && (
                <span className="inline-flex items-center gap-1 text-[var(--z-accent)]">
                  <Link2 className="w-4 h-4 text-[var(--z-text-muted)]" />
                  {profile.website.replace(/^https?:\/\//, "")}
                </span>
              )}
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-4 h-4" />
                {formatJoinedDate(profile.createdAt)}
              </span>
            </div>

            {/* Following / Followers counters */}
            <div className="mt-3 flex items-center gap-5 text-[14px] tabular-nums">
              <button
                type="button"
                onClick={() => onOpenConnections(profile.handle, "following")}
                className="hover:underline cursor-pointer"
              >
                <strong className="text-[var(--z-text)] font-bold">
                  {formatCompactNumber(profile.followingCount)}
                </strong>{" "}
                <span className="text-[var(--z-text-muted)]">{t("Following")}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenConnections(profile.handle, "followers")}
                className="hover:underline cursor-pointer"
              >
                <strong className="text-[var(--z-text)] font-bold">
                  {formatCompactNumber(profile.followersCount)}
                </strong>{" "}
                <span className="text-[var(--z-text-muted)]">
                  {profile.followersCount === 1 ? "Follower" : "Followers"}
                </span>
              </button>
            </div>
          </div>

          {/* Profile Tabs */}
          <div className="flex border-b border-[var(--z-border)]">
            {(
              [
                { id: "posts", label: t("Posts") },
                { id: "replies", label: t("Replies") },
                { id: "media", label: t("Media") },
                { id: "likes", label: t("Likes") },
              ] as const
            ).map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onChangeTab(t.id)}
                  className="flex-1 h-[50px] hover:bg-[var(--z-hover)] transition flex items-center justify-center relative cursor-pointer text-[14px]"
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
                    <span className="absolute bottom-0 h-[3.5px] w-14 rounded-full bg-[var(--z-accent)]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          {loading ? (
            <div className="p-10 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="py-16 px-8 text-center">
              <p className="text-lg font-bold text-[var(--z-text)]">
                {tab === "likes"
                  ? t("No likes yet")
                  : tab === "media"
                    ? t("No photos yet")
                    : tab === "replies"
                      ? t("No replies yet")
                      : `@${profile.handle} hasn't posted yet`}
              </p>
              <p className="text-sm text-[var(--z-text-muted)] mt-1">
                When posts appear here, they&apos;ll show up in this tab.
              </p>
            </div>
          ) : tab === "media" ? (
            <div className="grid grid-cols-3 gap-0.5 p-0.5">
              {posts
                .filter((p) => Boolean(p.mediaUrl))
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlers.onOpenPost(p.id)}
                    className="aspect-square overflow-hidden bg-[var(--z-surface)] relative group cursor-pointer"
                  >
                    <img
                      src={p.mediaUrl!}
                      alt={p.mediaAlt || t("Media post")}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                    />
                  </button>
                ))}
            </div>
          ) : (
            <div>
              {posts.map((p) => (
                <PostCard
                  key={`${tab}-${p.id}`}
                  post={p}
                  currentUser={currentUser}
                  handlers={handlers}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
