"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  MessageCircle,
  Repeat2,
  Heart,
  BarChart2,
  Bookmark,
  Share,
  MoreHorizontal,
  Trash2,
  Pin,
  Link2,
  UserPlus,
  UserMinus,
  Mail,
  Quote,
  Check,
  Sparkles,
  EyeOff,
  VolumeX,
  Flag,
  Users,
} from "lucide-react";
import type { PostView, PublicUser } from "@/lib/types";
import {
  formatCompactNumber,
  formatFullTimestamp,
  formatRelativeTime,
} from "@/lib/format";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { RichText } from "./RichText";
import { useI18n } from "@/lib/i18n/provider";

export interface PostActionHandlers {
  onOpenPost: (postId: number) => void;
  onSelectUser: (handle: string) => void;
  onSelectTag: (tag: string) => void;
  onLike: (postId: number) => void;
  onRepost: (postId: number) => void;
  onQuote: (post: PostView) => void;
  onReply: (post: PostView) => void;
  onBookmark: (postId: number) => void;
  onVote: (postId: number, optionId: string) => void;
  onDelete: (postId: number) => void;
  onPin: (postId: number) => void;
  onFollowToggle: (handle: string) => void;
  onMessageUser: (handle: string) => void;
  onOpenImage: (url: string, alt: string) => void;
  onShare: (post: PostView) => void;
  onHide: (postId: number) => void;
  onMute: (handle: string) => void;
  onReport: (postId: number) => void;
}

export function PostCard({
  post,
  currentUser,
  handlers,
  connectUp = false,
  connectDown = false,
  showReplyingTo = true,
}: {
  post: PostView;
  currentUser: PublicUser | null;
  handlers: PostActionHandlers;
  connectUp?: boolean;
  connectDown?: boolean;
  showReplyingTo?: boolean;
}) {
  const { t, tc } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [repostMenuOpen, setRepostMenuOpen] = useState(false);
  const [likePop, setLikePop] = useState(false);
  const [repostPop, setRepostPop] = useState(false);
  const [showAlt, setShowAlt] = useState(false);

  const menuRef = useRef<HTMLDivElement>(null);
  const repostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen && !repostMenuOpen) return;
    function handleOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
      if (repostRef.current && !repostRef.current.contains(e.target as Node)) {
        setRepostMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [menuOpen, repostMenuOpen]);

  const isOwn = currentUser?.id === post.authorId;
  const maxPollVotes = post.poll
    ? Math.max(...post.poll.options.map((o) => o.votes), 0)
    : 0;

  return (
    <article
      onClick={() => handlers.onOpenPost(post.id)}
      className={`px-4 transition-colors duration-100 hover:bg-[var(--z-hover)] cursor-pointer relative ${
        connectDown ? "pb-1" : "pb-3 border-b border-[var(--z-border)]"
      } ${connectUp ? "pt-1" : "pt-3"}`}
    >
      {/* Top context row: Pinned / Reposted */}
      {post.isPinned && (
        <div className="flex items-center gap-2.5 pl-7 pb-1 text-[12px] font-bold text-[var(--z-text-muted)]">
          <Pin className="w-3.5 h-3.5" />
          <span>{t("Pinned")}</span>
        </div>
      )}
      {!post.isPinned && post.repostedBy && (
        <div className="flex items-center gap-2.5 pl-7 pb-1 text-[12px] font-bold text-[var(--z-text-muted)]">
          <Repeat2 className="w-3.5 h-3.5" />
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlers.onSelectUser(post.repostedBy!.handle);
            }}
            className="hover:underline cursor-pointer"
          >
            {post.repostedBy.handle === currentUser?.handle
              ? t("You reposted")
              : `${post.repostedBy.displayName} reposted`}
          </button>
        </div>
      )}

      <div className="flex gap-3">
        {/* Left Avatar + Thread Connector */}
        <div className="flex flex-col items-center shrink-0 w-10">
          {connectUp && (
            <div className="w-0.5 h-2 bg-[var(--z-border)] -mt-1 mb-1 rounded-full" />
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handlers.onSelectUser(post.author.handle);
            }}
            className="rounded-full hover:opacity-90 transition cursor-pointer shrink-0"
            aria-label={`View ${post.author.displayName}'s profile`}
          >
            <UserAvatar
              handle={post.author.handle}
              displayName={post.author.displayName}
              avatarUrl={post.author.avatarUrl}
              accent={post.author.avatarAccent}
              size="md"
              square={post.author.verifiedType === "gold"}
            />
          </button>
          {connectDown && (
            <div className="w-0.5 flex-1 min-h-[16px] bg-[var(--z-border)] mt-1 rounded-full" />
          )}
        </div>

        {/* Right Body */}
        <div className="flex-1 min-w-0">
          {/* Author header row */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 min-w-0 text-[15px] leading-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlers.onSelectUser(post.author.handle);
                }}
                className="font-bold text-[var(--z-text)] hover:underline truncate cursor-pointer"
              >
                {post.author.displayName}
              </button>
              <VerifiedBadge type={post.author.verifiedType} />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlers.onSelectUser(post.author.handle);
                }}
                className="text-[var(--z-text-muted)] truncate text-[14px] cursor-pointer hover:underline"
              >
                @{post.author.handle}
              </button>
              <span className="text-[var(--z-text-muted)] shrink-0">·</span>
              <time
                dateTime={post.createdAt}
                title={formatFullTimestamp(post.createdAt)}
                className="text-[var(--z-text-muted)] text-[14px] hover:underline shrink-0 tabular-nums"
              >
                {formatRelativeTime(post.createdAt)}
              </time>
            </div>

            {/* Right controls: inline Follow pill + Overflow menu */}
            <div
              className="relative shrink-0 flex items-center gap-1.5"
              ref={menuRef}
              onClick={(e) => e.stopPropagation()}
            >
              {!isOwn && !post.author.isFollowing && (
                <button
                  type="button"
                  onClick={() => handlers.onFollowToggle(post.author.handle)}
                  className="px-3 py-1 rounded-full bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] hover:opacity-90 text-[12px] font-bold transition cursor-pointer"
                >
                  {t("Follow")}
                </button>
              )}
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                className="w-8 h-8 -mr-2 -my-1 rounded-full flex items-center justify-center text-[var(--z-text-muted)] hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
                aria-label={t("More post options")}
              >
                <MoreHorizontal className="w-[18px] h-[18px]" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 top-7 w-52 rounded-xl bg-[var(--z-bg)] border border-[var(--z-border)] py-1.5 z-30 animate-zeta-in"
                  style={{ boxShadow: "var(--z-shadow)" }}
                >
                  {isOwn && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onPin(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Pin className="w-4 h-4 text-[var(--z-text-muted)]" />
                        {currentUser?.pinnedPostId === post.id
                          ? t("Unpin from profile")
                          : t("Pin to profile")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onDelete(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-danger)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        {t("Delete post")}
                      </button>
                    </>
                  )}
                  {!isOwn && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onFollowToggle(post.author.handle);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        {post.author.isFollowing ? (
                          <>
                            <UserMinus className="w-4 h-4 text-[var(--z-text-muted)]" />
                            Unfollow @{post.author.handle}
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-4 h-4 text-[var(--z-text-muted)]" />
                            Follow @{post.author.handle}
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onMessageUser(post.author.handle);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Mail className="w-4 h-4 text-[var(--z-text-muted)]" />
                        Message @{post.author.handle}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onHide(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4 text-[var(--z-text-muted)]" />
                        {t("Not interested in this post")}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onMute(post.author.handle);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <VolumeX className="w-4 h-4 text-[var(--z-text-muted)]" />
                        Mute @{post.author.handle}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuOpen(false);
                          handlers.onReport(post.id);
                        }}
                        className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Flag className="w-4 h-4 text-[var(--z-text-muted)]" />
                        {t("Report post")}
                      </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      handlers.onShare(post);
                    }}
                    className="w-full px-3.5 py-2.5 text-left text-[14px] font-medium text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 text-[var(--z-text-muted)]" />
                    {t("Copy link to post")}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Replying-to subtitle */}
          {showReplyingTo && post.parentAuthorHandle && !connectUp && (
            <div className="text-[13px] text-[var(--z-text-muted)] mt-0.5 mb-0.5">
              Replying to{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlers.onSelectUser(post.parentAuthorHandle!);
                }}
                className="text-[var(--z-accent)] hover:underline cursor-pointer"
              >
                @{post.parentAuthorHandle}
              </button>
            </div>
          )}

          {/* Post body */}
          {post.content && (
            <RichText
              text={tc(post.content)}
              onSelectTag={handlers.onSelectTag}
              onSelectUser={handlers.onSelectUser}
              className="mt-1 text-[15px] leading-[1.42] text-[var(--z-text)]"
            />
          )}

          {/* Media attachment */}
          {post.mediaUrl && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                handlers.onOpenImage(
                  post.mediaUrl!,
                  post.mediaAlt || `Photo by @${post.author.handle}`
                );
              }}
              className="relative mt-2.5 rounded-2xl overflow-hidden border border-[var(--z-border)] bg-[var(--z-surface)] max-h-[380px] group"
            >
              <img
                src={post.mediaUrl}
                alt={post.mediaAlt || `Attachment by ${post.author.displayName}`}
                className="w-full max-h-[380px] object-cover block transition duration-300 group-hover:brightness-[0.96]"
                loading="lazy"
              />
              {post.mediaAlt && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setShowAlt((v) => !v);
                    }}
                    className="absolute bottom-2.5 left-2.5 px-1.5 py-0.5 rounded bg-black/75 text-white text-[11px] font-bold tracking-wider backdrop-blur-sm hover:bg-black cursor-pointer"
                  >
                    {t("ALT")}
                  </button>
                  {showAlt && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute inset-x-0 bottom-0 bg-black/90 text-white text-xs p-3 pr-10 backdrop-blur-sm border-t border-white/15"
                    >
                      <p className="font-semibold text-[11px] text-[var(--z-accent)] mb-0.5">
                        {t("Image description")}
                      </p>
                      <p className="leading-snug">{tc(post.mediaAlt)}</p>
                      <button
                        type="button"
                        onClick={() => setShowAlt(false)}
                        className="absolute top-2 right-2 text-zinc-400 hover:text-white text-xs px-1.5 py-0.5 cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* Interactive Poll */}
          {post.poll && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="mt-2.5 space-y-2"
            >
              {post.poll.options.map((opt) => {
                const showResults =
                  post.poll!.votedOptionId !== null || post.poll!.isEnded;
                const isSelected = post.poll!.votedOptionId === opt.id;
                const isWinner =
                  showResults && maxPollVotes > 0 && opt.votes === maxPollVotes;

                if (!showResults) {
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handlers.onVote(post.id, opt.id)}
                      className="w-full py-2 px-4 rounded-full border border-[var(--z-accent)] text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] font-semibold text-[14px] transition cursor-pointer text-center"
                    >
                      {tc(opt.label)}
                    </button>
                  );
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={post.poll!.isEnded}
                    onClick={() => handlers.onVote(post.id, opt.id)}
                    className="w-full relative overflow-hidden rounded-lg px-3 py-2 flex items-center justify-between gap-3 text-[14px] bg-[var(--z-surface)] border border-[var(--z-border)]/60 cursor-pointer disabled:cursor-default text-left"
                  >
                    <div
                      className="absolute inset-y-0 left-0 rounded-lg transition-all duration-500"
                      style={{
                        width: `${Math.max(opt.percentage, 2)}%`,
                        backgroundColor: isWinner
                          ? "var(--z-accent-soft)"
                          : "var(--z-hover-strong)",
                      }}
                    />
                    <span
                      className={`relative z-10 flex items-center gap-1.5 ${
                        isWinner ? "font-bold text-[var(--z-text)]" : "text-[var(--z-text)]"
                      }`}
                    >
                      {tc(opt.label)}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-[var(--z-accent)] stroke-[2.8]" />
                      )}
                    </span>
                    <span
                      className={`relative z-10 font-mono text-[13px] tabular-nums shrink-0 ${
                        isWinner
                          ? "font-bold text-[var(--z-accent)]"
                          : "text-[var(--z-text-muted)]"
                      }`}
                    >
                      {opt.percentage}%
                    </span>
                  </button>
                );
              })}
              <div className="text-[13px] text-[var(--z-text-muted)] pt-0.5 tabular-nums">
                {formatCompactNumber(post.poll.totalVotes)}{" "}
                {post.poll.totalVotes === 1 ? "vote" : "votes"} ·{" "}
                {post.poll.isEnded ? t("Final results") : t("Open poll")}
              </div>
            </div>
          )}

          {/* Embedded Quote Post */}
          {post.quotedPost && (
            <div
              onClick={(e) => {
                e.stopPropagation();
                handlers.onOpenPost(post.quotedPost!.id);
              }}
              className="mt-2.5 rounded-2xl border border-[var(--z-border)] overflow-hidden hover:bg-[var(--z-hover)] transition cursor-pointer"
            >
              <div className="p-3">
                <div className="flex items-center gap-1.5 text-[14px] min-w-0">
                  <UserAvatar
                    handle={post.quotedPost.author.handle}
                    displayName={post.quotedPost.author.displayName}
                    avatarUrl={post.quotedPost.author.avatarUrl}
                    accent={post.quotedPost.author.avatarAccent}
                    size="xs"
                    square={post.quotedPost.author.verifiedType === "gold"}
                  />
                  <span className="font-bold text-[var(--z-text)] truncate">
                    {post.quotedPost.author.displayName}
                  </span>
                  <VerifiedBadge type={post.quotedPost.author.verifiedType} />
                  <span className="text-[var(--z-text-muted)] truncate text-[13px]">
                    @{post.quotedPost.author.handle}
                  </span>
                  <span className="text-[var(--z-text-muted)]">·</span>
                  <span className="text-[var(--z-text-muted)] text-[13px] shrink-0 tabular-nums">
                    {formatRelativeTime(post.quotedPost.createdAt)}
                  </span>
                </div>
                <p className="mt-1 text-[14px] leading-snug text-[var(--z-text)] line-clamp-4 whitespace-pre-wrap">
                  {tc(post.quotedPost.content)}
                </p>
              </div>
              {post.quotedPost.mediaUrl && (
                <img
                  src={post.quotedPost.mediaUrl}
                  alt={post.quotedPost.mediaAlt || t("Quoted image")}
                  className="w-full max-h-[210px] object-cover border-t border-[var(--z-border)] block"
                />
              )}
            </div>
          )}

          {post.contextNote && <ContextNote text={tc(post.contextNote)} />}

          {/* Promoted label */}
          {post.isPromoted && (
            <div className="mt-1.5 inline-flex items-center gap-1 text-[12px] text-[var(--z-text-muted)]">
              <Sparkles className="w-3 h-3" />
              <span>{t("Promoted")}</span>
            </div>
          )}

          {/* Engagement Action Bar */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="mt-2 -ml-2 flex items-center justify-between max-w-[490px] text-[var(--z-text-muted)]"
          >
            {/* Reply */}
            <button
              type="button"
              onClick={() => handlers.onReply(post)}
              title={t("Reply")}
              aria-label={`Reply (${post.counts.replies})`}
              className="group inline-flex items-center gap-1 hover:text-[var(--z-accent)] transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-[var(--z-accent-soft)] transition">
                <MessageCircle className="w-[17px] h-[17px]" />
              </span>
              <span className="text-[13px] tabular-nums min-w-[14px] text-left">
                {post.counts.replies > 0
                  ? formatCompactNumber(post.counts.replies)
                  : ""}
              </span>
            </button>

            {/* Repost / Quote */}
            <div className="relative" ref={repostRef}>
              <button
                type="button"
                onClick={() => setRepostMenuOpen((v) => !v)}
                title={t("Repost")}
                aria-label={`Repost (${post.counts.reposts})`}
                className={`group inline-flex items-center gap-1 transition cursor-pointer ${
                  post.viewer.reposted
                    ? "text-[var(--z-repost)]"
                    : "hover:text-[var(--z-repost)]"
                }`}
              >
                <span className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-[var(--z-repost-soft)] transition">
                  <Repeat2
                    className={`w-[18px] h-[18px] ${
                      repostPop ? "animate-zeta-pop" : ""
                    }`}
                  />
                </span>
                <span className="text-[13px] tabular-nums min-w-[14px] text-left">
                  {post.counts.reposts > 0
                    ? formatCompactNumber(post.counts.reposts)
                    : ""}
                </span>
              </button>

              {repostMenuOpen && (
                <div
                  className="absolute left-0 bottom-9 w-36 rounded-xl bg-[var(--z-bg)] border border-[var(--z-border)] py-1 z-30 animate-zeta-in"
                  style={{ boxShadow: "var(--z-shadow)" }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setRepostMenuOpen(false);
                      setRepostPop(true);
                      setTimeout(() => setRepostPop(false), 260);
                      handlers.onRepost(post.id);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[14px] font-semibold text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Repeat2 className="w-4 h-4 text-[var(--z-repost)]" />
                    {post.viewer.reposted ? t("Undo repost") : "Repost"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRepostMenuOpen(false);
                      handlers.onQuote(post);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[14px] font-semibold text-[var(--z-text)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                  >
                    <Quote className="w-4 h-4 text-[var(--z-accent)]" />
                    {t("Quote")}
                  </button>
                </div>
              )}
            </div>

            {/* Like */}
            <button
              type="button"
              onClick={() => {
                setLikePop(true);
                setTimeout(() => setLikePop(false), 260);
                handlers.onLike(post.id);
              }}
              title={t("Like")}
              aria-label={`Like (${post.counts.likes})`}
              className={`group inline-flex items-center gap-1 transition cursor-pointer ${
                post.viewer.liked
                  ? "text-[var(--z-like)]"
                  : "hover:text-[var(--z-like)]"
              }`}
            >
              <span className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-[var(--z-like-soft)] transition">
                <Heart
                  className={`w-[17px] h-[17px] ${
                    post.viewer.liked ? "fill-current" : ""
                  } ${likePop ? "animate-zeta-pop" : ""}`}
                />
              </span>
              <span className="text-[13px] tabular-nums min-w-[14px] text-left">
                {post.counts.likes > 0
                  ? formatCompactNumber(post.counts.likes)
                  : ""}
              </span>
            </button>

            {/* Views */}
            <button
              type="button"
              onClick={() => handlers.onOpenPost(post.id)}
              title={`${post.counts.views.toLocaleString()} views`}
              aria-label={`${post.counts.views} views`}
              className="group hidden xs:inline-flex sm:inline-flex items-center gap-1 hover:text-[var(--z-accent)] transition cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full flex items-center justify-center group-hover:bg-[var(--z-accent-soft)] transition">
                <BarChart2 className="w-[17px] h-[17px]" />
              </span>
              <span className="text-[13px] tabular-nums min-w-[20px] text-left">
                {formatCompactNumber(post.counts.views)}
              </span>
            </button>

            {/* Bookmark + Share */}
            <div className="inline-flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => handlers.onBookmark(post.id)}
                title={post.viewer.bookmarked ? t("Remove bookmark") : "Bookmark"}
                aria-label={t("Bookmark")}
                className={`w-8 h-8 rounded-full flex items-center justify-center transition cursor-pointer ${
                  post.viewer.bookmarked
                    ? "text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                    : "hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                }`}
              >
                <Bookmark
                  className={`w-[17px] h-[17px] ${
                    post.viewer.bookmarked ? "fill-current" : ""
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => handlers.onShare(post)}
                title={t("Share")}
                aria-label={t("Share post")}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
              >
                <Share className="w-[16px] h-[16px]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ContextNote({ text }: { text: string }) {
  const { t } = useI18n();
  const [rated, setRated] = useState<null | "yes" | "no">(null);
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="mt-2.5 rounded-2xl border border-[var(--z-border)] overflow-hidden cursor-default"
    >
      <div className="px-3 py-2 bg-[var(--z-surface)] flex items-center gap-2 text-[13px] font-bold text-[var(--z-text)]">
        <Users className="w-4 h-4 text-[var(--z-accent)]" />
        {t("Readers added context")}
      </div>
      <p className="px-3 pt-2 text-[14px] leading-snug text-[var(--z-text)]">{text}</p>
      <div className="px-3 py-2 flex items-center gap-2 text-[12px] text-[var(--z-text-muted)]">
        {rated ? (
          <span>{t("Thanks. Your rating helps keep Galrton slightly more honest.")}</span>
        ) : (
          <>
            <span>{t("Do you find this helpful?")}</span>
            <button
              type="button"
              onClick={() => setRated("yes")}
              className="px-2.5 py-0.5 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] font-semibold text-[var(--z-text)] cursor-pointer"
            >
              {t("Yes")}
            </button>
            <button
              type="button"
              onClick={() => setRated("no")}
              className="px-2.5 py-0.5 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] font-semibold text-[var(--z-text)] cursor-pointer"
            >
              {t("No")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
