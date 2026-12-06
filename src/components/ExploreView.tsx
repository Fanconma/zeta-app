"use client";

import React, { useState } from "react";
import { Search, X, TrendingUp, Flame, ArrowLeft } from "lucide-react";
import type { PostView, PublicUser, TrendView } from "@/lib/types";
import { formatCompactNumber } from "@/lib/format";
import { PostCard, type PostActionHandlers } from "./PostCard";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { CityHallView } from "./CityHallView";
import { useI18n } from "@/lib/i18n/provider";

export function ExploreView({
  query,
  onQueryChange,
  trends,
  searchUsers,
  searchPosts,
  allUsers,
  mediaPosts,
  loading,
  currentUser,
  handlers,
  onSelectTrend,
  onClearSearch,
}: {
  query: string;
  onQueryChange: (val: string) => void;
  trends: TrendView[];
  searchUsers: PublicUser[];
  searchPosts: PostView[];
  allUsers: PublicUser[];
  mediaPosts: PostView[];
  loading: boolean;
  currentUser: PublicUser | null;
  handlers: PostActionHandlers;
  onSelectTrend: (tag: string) => void;
  onClearSearch: () => void;
}) {
  const { t, tc } = useI18n();
  const [browseTab, setBrowseTab] = useState<"trending" | "people" | "media" | "city">(
    "trending"
  );
  const [searchTab, setSearchTab] = useState<"posts" | "people" | "media">(
    "posts"
  );

  const hasQuery = query.trim().length > 0;

  return (
    <div>
      {/* Sticky search header */}
      <div
        className="sticky top-0 z-20 border-b border-[var(--z-border)] backdrop-blur-md"
        style={{ backgroundColor: "var(--z-bg-translucent)" }}
      >
        <div className="px-4 py-2 flex items-center gap-3">
          {hasQuery && (
            <button
              type="button"
              onClick={onClearSearch}
              className="w-9 h-9 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--z-hover-strong)] transition cursor-pointer shrink-0"
              aria-label={t("Clear search")}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--z-text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t("Search Zeta posts, #tags, or @handles")}
              className="w-full h-10 pl-10 pr-9 rounded-full bg-[var(--z-surface)] border border-transparent focus:border-[var(--z-accent)] focus:bg-[var(--z-bg)] text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] outline-none transition"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={onClearSearch}
                className="w-6 h-6 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer hover:opacity-90"
                aria-label={t("Clear query")}
              >
                <X className="w-3.5 h-3.5 stroke-[2.6]" />
              </button>
            )}
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex">
          {hasQuery
            ? (
                [
                  { id: "posts", label: t("Posts ({count})", { count: searchPosts.length }) },
                  { id: "people", label: `People (${searchUsers.length})` },
                  {
                    id: "media",
                    label: `Media (${searchPosts.filter((p) => p.mediaUrl).length})`,
                  },
                ] as const
              ).map((tab) => {
                const active = searchTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setSearchTab(tab.id)}
                    className="flex-1 h-[46px] hover:bg-[var(--z-hover)] transition flex items-center justify-center relative cursor-pointer text-[14px]"
                  >
                    <span
                      className={
                        active
                          ? "font-bold text-[var(--z-text)]"
                          : "font-medium text-[var(--z-text-muted)]"
                      }
                    >
                      {tab.label}
                    </span>
                    {active && (
                      <span className="absolute bottom-0 h-[3.5px] w-14 rounded-full bg-[var(--z-accent)]" />
                    )}
                  </button>
                );
              })
            : (
                [
                  { id: "trending", label: t("Trending") },
                  { id: "people", label: t("Directory") },
                  { id: "media", label: t("Media") },
                  { id: "city", label: t("City") },
                ] as const
              ).map((tab) => {
                const active = browseTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBrowseTab(tab.id)}
                    className="flex-1 h-[46px] hover:bg-[var(--z-hover)] transition flex items-center justify-center relative cursor-pointer text-[14px]"
                  >
                    <span
                      className={
                        active
                          ? "font-bold text-[var(--z-text)]"
                          : "font-medium text-[var(--z-text-muted)]"
                      }
                    >
                      {tab.label}
                    </span>
                    {active && (
                      <span className="absolute bottom-0 h-[3.5px] w-14 rounded-full bg-[var(--z-accent)]" />
                    )}
                  </button>
                );
              })}
        </div>
      </div>

      {/* SEARCH RESULTS MODE */}
      {hasQuery ? (
        loading ? (
          <div className="p-12 flex justify-center">
            <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
          </div>
        ) : searchTab === "people" ? (
          searchUsers.length === 0 ? (
            <EmptySearch query={query} kind="accounts" />
          ) : (
            <div>
              {searchUsers.map((u) => (
                <UserDirectoryRow
                  key={u.id}
                  user={u}
                  currentUser={currentUser}
                  onSelectUser={handlers.onSelectUser}
                  onFollowToggle={handlers.onFollowToggle}
                />
              ))}
            </div>
          )
        ) : searchTab === "media" ? (
          searchPosts.filter((p) => p.mediaUrl).length === 0 ? (
            <EmptySearch query={query} kind="photos" />
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-0.5 p-0.5">
              {searchPosts
                .filter((p) => p.mediaUrl)
                .map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlers.onOpenPost(p.id)}
                    className="aspect-square overflow-hidden bg-[var(--z-surface)] cursor-pointer group"
                  >
                    <img
                      src={p.mediaUrl!}
                      alt={p.mediaAlt || t("Matched media")}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                  </button>
                ))}
            </div>
          )
        ) : searchPosts.length === 0 && searchUsers.length === 0 ? (
          <EmptySearch query={query} kind="results" />
        ) : (
          <div>
            {searchUsers.length > 0 && (
              <div className="border-b border-[var(--z-border)]">
                <div className="px-4 pt-3 pb-1 text-[13px] font-bold text-[var(--z-text-muted)] uppercase tracking-wider">
                  {t("People")}
                </div>
                {searchUsers.slice(0, 3).map((u) => (
                  <UserDirectoryRow
                    key={u.id}
                    user={u}
                    currentUser={currentUser}
                    onSelectUser={handlers.onSelectUser}
                    onFollowToggle={handlers.onFollowToggle}
                  />
                ))}
              </div>
            )}
            {searchPosts.map((p) => (
              <PostCard
                key={p.id}
                post={p}
                currentUser={currentUser}
                handlers={handlers}
              />
            ))}
          </div>
        )
      ) : /* BROWSE EXPLORE MODE */
      browseTab === "trending" ? (
        <div>
          {/* Featured Galrton Story Hero Banner */}
          <button
            type="button"
            onClick={() => onSelectTrend("#HarborBlackout")}
            className="w-full relative aspect-[16/9] max-h-[290px] overflow-hidden block text-left group cursor-pointer border-b border-[var(--z-border)]"
          >
            <img
              src="/images/post-skyline.png"
              alt={t("Galrton Harbor live report")}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/35 to-transparent" />
            <div className="absolute top-3 left-4 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] text-[11px] font-extrabold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {t("Live Dispatch")}
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <p className="text-[12px] font-medium text-zinc-300 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[var(--z-accent)]" />
                {t("Galrton · Civic Wire")}
              </p>
              <h2 className="text-[22px] sm:text-[24px] font-extrabold leading-tight tracking-tight mt-0.5">
                {t("East Seawall Grid Surge Prompts Rolling Harbor Brownout")}
              </h2>
              <p className="text-[13px] text-zinc-300 mt-1 line-clamp-1">
                {t("Follow live updates from @galrton_pulse, @metro_transit, and Eastside residents.")}
              </p>
            </div>
          </button>

          {/* Trend Rows */}
          <div>
            {trends.map((trend, idx) => (
              <button
                key={trend.id}
                type="button"
                onClick={() => onSelectTrend(trend.tag)}
                className="w-full px-4 py-3.5 text-left hover:bg-[var(--z-hover)] border-b border-[var(--z-border)] transition flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[12px] text-[var(--z-text-muted)] flex items-center gap-1.5">
                    <span className="font-mono">{idx + 1}</span>
                    <span>·</span>
                    <span>{tc(trend.category)}</span>
                  </div>
                  <div className="text-[16px] font-bold text-[var(--z-text)] mt-0.5">
                    {trend.tag}
                  </div>
                  {trend.description && (
                    <p className="text-[13px] text-[var(--z-text-muted)] mt-0.5 line-clamp-2">
                      {tc(trend.description)}
                    </p>
                  )}
                  <div className="text-[12px] text-[var(--z-text-muted)] mt-1 tabular-nums">
                    {t("{count} posts", { count: formatCompactNumber(trend.postCount) })}
                  </div>
                </div>
                <TrendingUp className="w-4 h-4 text-[var(--z-text-muted)] shrink-0 mt-1" />
              </button>
            ))}
          </div>
        </div>
      ) : browseTab === "people" ? (
        <div>
          <div className="px-4 py-3 border-b border-[var(--z-border)] text-[13px] text-[var(--z-text-muted)]">
            Active citizens &amp; official feeds in Galrton
          </div>
          {allUsers.map((u) => (
            <UserDirectoryRow
              key={u.id}
              user={u}
              currentUser={currentUser}
              onSelectUser={handlers.onSelectUser}
              onFollowToggle={handlers.onFollowToggle}
            />
          ))}
        </div>
      ) : browseTab === "city" ? (
        <CityHallView onSelectUser={handlers.onSelectUser} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-0.5 p-0.5">
          {mediaPosts.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handlers.onOpenPost(p.id)}
              className="aspect-square overflow-hidden bg-[var(--z-surface)] relative group cursor-pointer text-left"
            >
              <img
                src={p.mediaUrl!}
                alt={p.mediaAlt || t("Gallery post")}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition">
                <span className="text-[11px] font-semibold text-white">
                  @{p.author.handle}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function UserDirectoryRow({
  user,
  currentUser,
  onSelectUser,
  onFollowToggle,
}: {
  user: PublicUser;
  currentUser: PublicUser | null;
  onSelectUser: (handle: string) => void;
  onFollowToggle: (handle: string) => void;
}) {
  const { t, tc } = useI18n();
  const isMe = currentUser?.id === user.id;
  return (
    <div
      onClick={() => onSelectUser(user.handle)}
      className="px-4 py-3 hover:bg-[var(--z-hover)] border-b border-[var(--z-border)] transition flex items-start gap-3 cursor-pointer"
    >
      <UserAvatar
        handle={user.handle}
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        accent={user.avatarAccent}
        size="md"
        square={user.verifiedType === "gold"}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-bold text-[15px] hover:underline truncate">
                {user.displayName}
              </span>
              <VerifiedBadge type={user.verifiedType} />
            </div>
            <div className="text-[13px] text-[var(--z-text-muted)] truncate flex items-center gap-1.5">
              <span>@{user.handle}</span>
              {user.followsYou && !isMe && (
                <span className="px-1.5 py-0.2 rounded bg-[var(--z-surface-elevated)] text-[10px]">
                  {t("Follows you")}
                </span>
              )}
            </div>
          </div>
          {!isMe && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onFollowToggle(user.handle);
              }}
              className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-bold transition cursor-pointer ${
                user.isFollowing
                  ? "border border-[var(--z-border)] text-[var(--z-text)] hover:border-[var(--z-danger)] hover:text-[var(--z-danger)]"
                  : "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] hover:opacity-90"
              }`}
            >
              {user.isFollowing ? t("Following") : t("Follow")}
            </button>
          )}
        </div>
        {user.bio && (
          <p className="mt-1 text-[14px] text-[var(--z-text)] line-clamp-2 leading-snug">
            {tc(user.bio)}
          </p>
        )}
      </div>
    </div>
  );
}

function EmptySearch({ query, kind }: { query: string; kind: string }) {
  const { t } = useI18n();
  return (
    <div className="py-16 px-8 text-center">
      <p className="text-lg font-bold">
        No {kind} for &ldquo;{query}&rdquo;
      </p>
      <p className="text-sm text-[var(--z-text-muted)] mt-1">
        {t("Try searching for #HarborBlackout, #Signal09, #NovusDeck, or @kora_tech.")}
      </p>
    </div>
  );
}
