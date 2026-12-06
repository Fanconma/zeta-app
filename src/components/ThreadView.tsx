"use client";

import React from "react";
import {
  ArrowLeft,
  MessageCircle,
  Repeat2,
  Heart,
  Bookmark,
  Share,
  Trash2,
  Check,
  Quote,
} from "lucide-react";
import type { PostView, PublicUser } from "@/lib/types";
import {
  formatCompactNumber,
  formatFullTimestamp,
  formatRelativeTime,
} from "@/lib/format";
import { PostCard, ContextNote, type PostActionHandlers } from "./PostCard";
import { PostComposer } from "./PostComposer";
import { RichText } from "./RichText";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { useI18n } from "@/lib/i18n/provider";

export function ThreadView({
  post,
  ancestors,
  replies,
  loading,
  currentUser,
  handlers,
  onBack,
  onReplyCreated,
  onRequireAuth,
  onToast,
}: {
  post: PostView | null;
  ancestors: PostView[];
  replies: PostView[];
  loading: boolean;
  currentUser: PublicUser | null;
  handlers: PostActionHandlers;
  onBack: () => void;
  onReplyCreated: (reply: PostView) => void;
  onRequireAuth: () => void;
  onToast: (msg: string) => void;
}) {
  const { t, tc } = useI18n();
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
        <h1 className="text-[19px] font-bold tracking-tight">{t("Post")}</h1>
      </div>

      {loading && !post ? (
        <div className="p-10 flex justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
        </div>
      ) : !post ? (
        <div className="p-12 text-center">
          <p className="text-lg font-bold">{t("This post doesn't exist")}</p>
          <p className="text-sm text-[var(--z-text-muted)] mt-1">
            {t("It may have been deleted by its author.")}
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 px-5 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
          >
            {t("Back to timeline")}
          </button>
        </div>
      ) : (
        <>
          {/* Ancestor chain */}
          {ancestors.map((anc, i) => (
            <PostCard
              key={anc.id}
              post={anc}
              currentUser={currentUser}
              handlers={handlers}
              connectUp={i > 0}
              connectDown
              showReplyingTo={i === 0}
            />
          ))}

          {/* Focused Hero Post */}
          <article className="px-4 pt-3 pb-2 border-b border-[var(--z-border)]">
            {ancestors.length > 0 && (
              <div className="pl-[19px] -mt-2 mb-1">
                <div className="w-0.5 h-3 bg-[var(--z-border)]" />
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => handlers.onSelectUser(post.author.handle)}
                  className="cursor-pointer shrink-0"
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
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handlers.onSelectUser(post.author.handle)}
                      className="font-bold text-[15px] hover:underline truncate cursor-pointer"
                    >
                      {post.author.displayName}
                    </button>
                    <VerifiedBadge type={post.author.verifiedType} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handlers.onSelectUser(post.author.handle)}
                    className="text-[14px] text-[var(--z-text-muted)] hover:underline truncate block cursor-pointer"
                  >
                    @{post.author.handle}
                  </button>
                </div>
              </div>

              {currentUser?.id === post.authorId ? (
                <button
                  type="button"
                  onClick={() => handlers.onDelete(post.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--z-border)] hover:border-[var(--z-danger)] hover:text-[var(--z-danger)] text-xs font-semibold text-[var(--z-text-muted)] transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {t("Delete")}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handlers.onFollowToggle(post.author.handle)}
                  className={`px-4 py-1.5 rounded-full text-sm font-bold transition cursor-pointer ${
                    post.author.isFollowing
                      ? "border border-[var(--z-border)] text-[var(--z-text)] hover:border-[var(--z-danger)] hover:text-[var(--z-danger)]"
                      : "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] hover:opacity-90"
                  }`}
                >
                  {post.author.isFollowing ? t("Following") : t("Follow")}
                </button>
              )}
            </div>

            {post.content && (
              <RichText
                text={tc(post.content)}
                onSelectTag={handlers.onSelectTag}
                onSelectUser={handlers.onSelectUser}
                className="mt-3.5 text-[18px] leading-[1.45] text-[var(--z-text)]"
              />
            )}

            {post.mediaUrl && (
              <div
                onClick={() =>
                  handlers.onOpenImage(
                    post.mediaUrl!,
                    post.mediaAlt || `Photo by @${post.author.handle}`
                  )
                }
                className="mt-3 rounded-2xl overflow-hidden border border-[var(--z-border)] bg-[var(--z-surface)] cursor-pointer"
              >
                <img
                  src={post.mediaUrl}
                  alt={post.mediaAlt || t("Post image")}
                  className="w-full max-h-[500px] object-cover block"
                />
              </div>
            )}

            {/* Poll in thread view */}
            {post.poll && (
              <div className="mt-3.5 space-y-2">
                {post.poll.options.map((opt) => {
                  const showResults =
                    post.poll!.votedOptionId !== null || post.poll!.isEnded;
                  const maxV = Math.max(
                    ...post.poll!.options.map((o) => o.votes),
                    0
                  );
                  const isWin = showResults && maxV > 0 && opt.votes === maxV;
                  const isSel = post.poll!.votedOptionId === opt.id;
                  if (!showResults) {
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handlers.onVote(post.id, opt.id)}
                        className="w-full py-2.5 px-4 rounded-full border border-[var(--z-accent)] text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] font-semibold text-[15px] transition cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    );
                  }
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={post.poll!.isEnded}
                      onClick={() => handlers.onVote(post.id, opt.id)}
                      className="w-full relative overflow-hidden rounded-lg px-3.5 py-2.5 flex items-center justify-between text-[15px] bg-[var(--z-surface)] border border-[var(--z-border)]/70 cursor-pointer text-left"
                    >
                      <div
                        className="absolute inset-y-0 left-0 rounded-lg transition-all duration-500"
                        style={{
                          width: `${Math.max(opt.percentage, 2)}%`,
                          backgroundColor: isWin
                            ? "var(--z-accent-soft)"
                            : "var(--z-hover-strong)",
                        }}
                      />
                      <span
                        className={`relative z-10 flex items-center gap-1.5 ${
                          isWin ? "font-bold" : ""
                        }`}
                      >
                        {opt.label}
                        {isSel && (
                          <Check className="w-4 h-4 text-[var(--z-accent)] stroke-[2.8]" />
                        )}
                      </span>
                      <span className="relative z-10 font-mono text-sm tabular-nums">
                        {opt.percentage}%
                      </span>
                    </button>
                  );
                })}
                <div className="text-[13px] text-[var(--z-text-muted)] tabular-nums">
                  {post.poll.totalVotes.toLocaleString()} votes ·{" "}
                  {post.poll.isEnded ? t("Final results") : t("Open poll")}
                </div>
              </div>
            )}

            {/* Quoted post */}
            {post.quotedPost && (
              <div
                onClick={() => handlers.onOpenPost(post.quotedPost!.id)}
                className="mt-3 rounded-2xl border border-[var(--z-border)] overflow-hidden hover:bg-[var(--z-hover)] transition cursor-pointer"
              >
                <div className="p-3">
                  <div className="flex items-center gap-1.5 text-sm">
                    <UserAvatar
                      handle={post.quotedPost.author.handle}
                      displayName={post.quotedPost.author.displayName}
                      avatarUrl={post.quotedPost.author.avatarUrl}
                      accent={post.quotedPost.author.avatarAccent}
                      size="xs"
                    />
                    <span className="font-bold">
                      {post.quotedPost.author.displayName}
                    </span>
                    <VerifiedBadge type={post.quotedPost.author.verifiedType} />
                    <span className="text-[var(--z-text-muted)]">
                      @{post.quotedPost.author.handle} ·{" "}
                      {formatRelativeTime(post.quotedPost.createdAt)}
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] leading-snug whitespace-pre-wrap">
                    {tc(post.quotedPost.content)}
                  </p>
                </div>
                {post.quotedPost.mediaUrl && (
                  <img
                    src={post.quotedPost.mediaUrl}
                    alt={post.quotedPost.mediaAlt || t("Quoted media")}
                    className="w-full max-h-56 object-cover border-t border-[var(--z-border)]"
                  />
                )}
              </div>
            )}

            {post.contextNote && <ContextNote text={tc(post.contextNote)} />}

            {/* Full timestamp & views */}
            <div className="mt-3.5 pb-3 border-b border-[var(--z-border)] flex flex-wrap items-center gap-1.5 text-[14px] text-[var(--z-text-muted)] tabular-nums">
              <span>{formatFullTimestamp(post.createdAt)}</span>
              <span>·</span>
              <span>
                <strong className="text-[var(--z-text)] font-bold">
                  {formatCompactNumber(post.counts.views)}
                </strong>{" "}
                Views
              </span>
            </div>

            {/* Stats bar */}
            <div className="py-3 border-b border-[var(--z-border)] flex flex-wrap items-center gap-5 text-[14px] text-[var(--z-text-muted)] tabular-nums">
              <span>
                <strong className="text-[var(--z-text)] font-bold">
                  {post.counts.replies}
                </strong>{" "}
                {post.counts.replies === 1 ? "Reply" : "Replies"}
              </span>
              <span>
                <strong className="text-[var(--z-text)] font-bold">
                  {post.counts.reposts}
                </strong>{" "}
                {post.counts.reposts === 1 ? t("Repost") : "Reposts"}
              </span>
              <span>
                <strong className="text-[var(--z-text)] font-bold">
                  {post.counts.likes}
                </strong>{" "}
                {post.counts.likes === 1 ? "Like" : "Likes"}
              </span>
              <span>
                <strong className="text-[var(--z-text)] font-bold">
                  {post.counts.bookmarks}
                </strong>{" "}
                {post.counts.bookmarks === 1 ? "Bookmark" : "Bookmarks"}
              </span>
            </div>

            {/* Large action icons */}
            <div className="py-1.5 flex items-center justify-around text-[var(--z-text-muted)]">
              <button
                type="button"
                onClick={() => handlers.onReply(post)}
                title={t("Reply")}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
              >
                <MessageCircle className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handlers.onRepost(post.id)}
                title={post.viewer.reposted ? t("Undo repost") : t("Repost")}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
                  post.viewer.reposted
                    ? "text-[var(--z-repost)] bg-[var(--z-repost-soft)]"
                    : "hover:text-[var(--z-repost)] hover:bg-[var(--z-repost-soft)]"
                }`}
              >
                <Repeat2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => handlers.onQuote(post)}
                title={t("Quote post")}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
              >
                <Quote className="w-[18px] h-[18px]" />
              </button>
              <button
                type="button"
                onClick={() => handlers.onLike(post.id)}
                title={t("Like")}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
                  post.viewer.liked
                    ? "text-[var(--z-like)]"
                    : "hover:text-[var(--z-like)] hover:bg-[var(--z-like-soft)]"
                }`}
              >
                <Heart
                  className={`w-5 h-5 ${post.viewer.liked ? "fill-current" : ""}`}
                />
              </button>
              <button
                type="button"
                onClick={() => handlers.onBookmark(post.id)}
                title={t("Bookmark")}
                className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
                  post.viewer.bookmarked
                    ? "text-[var(--z-accent)]"
                    : "hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                }`}
              >
                <Bookmark
                  className={`w-5 h-5 ${
                    post.viewer.bookmarked ? "fill-current" : ""
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => handlers.onShare(post)}
                title={t("Copy link")}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer"
              >
                <Share className="w-5 h-5" />
              </button>
            </div>
          </article>

          {/* Inline reply composer */}
          <PostComposer
            currentUser={currentUser}
            parentPostId={post.id}
            replyingToHandle={post.author.handle}
            placeholder={t("Post your reply")}
            submitLabel="Reply"
            compact
            onCreated={onReplyCreated}
            onRequireAuth={onRequireAuth}
            onToast={onToast}
          />

          {/* Replies */}
          {replies.length === 0 ? (
            <div className="py-12 px-6 text-center text-[var(--z-text-muted)] text-sm">
              No replies yet. Be the first to respond to @{post.author.handle}.
            </div>
          ) : (
            <div>
              {replies.map((reply) => (
                <PostCard
                  key={reply.id}
                  post={reply}
                  currentUser={currentUser}
                  handlers={handlers}
                  showReplyingTo={false}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
