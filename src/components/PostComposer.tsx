"use client";

import { zfetch } from "@/lib/client";

import React, { useEffect, useRef, useState } from "react";
import {
  Image as ImageIcon,
  BarChart3,
  Smile,
  X,
  Plus,
  Upload,
  Sparkles,
  Globe,
  Loader2,
} from "lucide-react";
import type { PostView, PublicUser } from "@/lib/types";
import { CURATED_IN_GAME_MEDIA, formatRelativeTime } from "@/lib/format";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { useI18n } from "@/lib/i18n/provider";

const QUICK_EMOJIS = [
  "⚡",
  "🔥",
  "🌧️",
  "🌆",
  "☕",
  "💻",
  "📡",
  "🚇",
  "🎧",
  "✨",
  "😂",
  "👀",
  "❤️",
  "🚀",
  "🛠️",
  "📷",
  "🥐",
  "🥤",
  "🌙",
  "👾",
  "🙌",
  "💯",
  "🤔",
  "🎉",
];

const MAX_CHARS = 280;

export function PostComposer({
  currentUser,
  placeholder,
  submitLabel,
  parentPostId = null,
  replyingToHandle = null,
  quotedPost = null,
  compact = false,
  autoFocus = false,
  onCreated,
  onRequireAuth,
  onToast,
}: {
  currentUser: PublicUser | null;
  placeholder?: string;
  submitLabel?: string;
  parentPostId?: number | null;
  replyingToHandle?: string | null;
  quotedPost?: PostView | null;
  compact?: boolean;
  autoFocus?: boolean;
  onCreated: (post: PostView) => void;
  onRequireAuth: () => void;
  onToast: (msg: string) => void;
}) {
  const { t, tc } = useI18n();
  const placeholderText = placeholder ?? t("What's happening in Galrton?");
  const submitText = submitLabel ?? t("Post");
  const [content, setContent] = useState("");
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaAlt, setMediaAlt] = useState("");
  const [showAltInput, setShowAltInput] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(["", ""]);
  const [pollDuration, setPollDuration] = useState(24);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) {
      textareaRef.current?.focus();
    }
  }, [autoFocus]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.max(compact ? 44 : 62, Math.min(el.scrollHeight, 260))}px`;
  }, [content, compact]);

  const charCount = content.length;
  const remaining = MAX_CHARS - charCount;
  const overLimit = remaining < 0;
  const progress = Math.min(1, charCount / MAX_CHARS);
  const ringCircumference = 2 * Math.PI * 10;

  const validPollOptions = pollOptions.map((o) => o.trim()).filter(Boolean);
  const canSubmit =
    !submitting &&
    !uploading &&
    !overLimit &&
    (content.trim().length > 0 || Boolean(mediaUrl) || Boolean(quotedPost)) &&
    (!showPoll || validPollOptions.length >= 2);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await zfetch("/api/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("Upload failed"));
        return;
      }
      setMediaUrl(data.url);
      setMediaAlt(file.name.replace(/\.[^.]+$/, ""));
      setShowPoll(false);
      setShowGallery(false);
    } catch {
      setError(t("Failed to upload image"));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit() {
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    if (!canSubmit) return;

    setSubmitting(true);
    setError(null);
    try {
      const res = await zfetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          mediaUrl,
          mediaAlt: mediaAlt.trim() || null,
          parentPostId,
          quotePostId: quotedPost?.id ?? null,
          pollOptions: showPoll ? validPollOptions : null,
          pollDurationHours: showPoll ? pollDuration : undefined,
        }),
      });
      const data = await res.json();
      if (res.status === 401) {
        onRequireAuth();
        return;
      }
      if (!res.ok) {
        setError(data.error || t("Could not publish post"));
        return;
      }

      setContent("");
      setMediaUrl(null);
      setMediaAlt("");
      setShowAltInput(false);
      setShowPoll(false);
      setPollOptions(["", ""]);
      setShowGallery(false);
      setShowEmojis(false);
      onCreated(data.post);
      onToast(parentPostId ? t("Reply sent") : t("Your post was published"));
    } catch {
      setError(t("Network error while publishing post"));
    } finally {
      setSubmitting(false);
    }
  }

  function insertEmoji(emoji: string) {
    const el = textareaRef.current;
    if (!el) {
      setContent((c) => c + emoji);
      return;
    }
    const start = el.selectionStart ?? content.length;
    const end = el.selectionEnd ?? content.length;
    const next = content.slice(0, start) + emoji + content.slice(end);
    setContent(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + emoji.length, start + emoji.length);
    }, 0);
  }

  return (
    <div
      className={`px-4 ${compact ? "py-3" : "pt-3 pb-2.5"} border-b border-[var(--z-border)]`}
    >
      {replyingToHandle && (
        <div className="pl-[52px] pb-1.5 text-[13px] text-[var(--z-text-muted)]">
          Replying to{" "}
          <span className="text-[var(--z-accent)]">@{replyingToHandle}</span>
        </div>
      )}

      <div className="flex gap-3">
        <div className="pt-0.5 shrink-0">
          {currentUser ? (
            <UserAvatar
              handle={currentUser.handle}
              displayName={currentUser.displayName}
              avatarUrl={currentUser.avatarUrl}
              accent={currentUser.avatarAccent}
              size="md"
              square={currentUser.verifiedType === "gold"}
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[var(--z-surface-elevated)] border border-[var(--z-border)] flex items-center justify-center text-[var(--z-text-muted)] text-xs font-bold">
              ?
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                void handleSubmit();
              }
            }}
            placeholder={
              currentUser ? placeholderText : t("Sign in to broadcast on Zeta...")
            }
            rows={compact ? 1 : 2}
            className="w-full bg-transparent text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] text-[18px] sm:text-[19px] leading-snug resize-none outline-none py-1.5"
          />

          {/* Attached media preview */}
          {mediaUrl && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-[var(--z-border)] bg-[var(--z-surface)]">
              <img
                src={mediaUrl}
                alt={mediaAlt || t("Attachment preview")}
                className="w-full max-h-[300px] object-cover block"
              />
              <button
                type="button"
                onClick={() => {
                  setMediaUrl(null);
                  setMediaAlt("");
                  setShowAltInput(false);
                }}
                className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/75 hover:bg-black text-white flex items-center justify-center backdrop-blur-sm transition cursor-pointer"
                aria-label={t("Remove image")}
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setShowAltInput((v) => !v)}
                className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-black/75 hover:bg-black text-white text-[11px] font-semibold tracking-wide backdrop-blur-sm transition cursor-pointer"
              >
                {mediaAlt ? t("ALT ✓") : t("+ ALT")}
              </button>
              {showAltInput && (
                <div className="p-2 bg-black/85 border-t border-[var(--z-border)]">
                  <input
                    type="text"
                    value={mediaAlt}
                    onChange={(e) => setMediaAlt(e.target.value)}
                    placeholder={t("Add image description (alt text)...")}
                    maxLength={200}
                    className="w-full text-xs text-white bg-transparent outline-none placeholder:text-zinc-400"
                  />
                </div>
              )}
            </div>
          )}

          {/* Poll builder */}
          {showPoll && (
            <div className="mt-2 rounded-2xl border border-[var(--z-border)] p-3 space-y-2.5 bg-[var(--z-surface)]/50">
              <div className="flex items-center justify-between text-xs font-semibold text-[var(--z-text-muted)]">
                <span>{t("Create Poll")}</span>
                <button
                  type="button"
                  onClick={() => {
                    setShowPoll(false);
                    setPollOptions(["", ""]);
                  }}
                  className="text-[var(--z-danger)] hover:underline cursor-pointer"
                >
                  {t("Remove poll")}
                </button>
              </div>
              {pollOptions.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const next = [...pollOptions];
                      next[idx] = e.target.value;
                      setPollOptions(next);
                    }}
                    placeholder={`Choice ${idx + 1}${idx >= 2 ? t(" (optional)") : ""}`}
                    maxLength={60}
                    className="flex-1 px-3 py-2 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-sm text-[var(--z-text)] outline-none transition"
                  />
                  {pollOptions.length > 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPollOptions(pollOptions.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 rounded-full hover:bg-[var(--z-hover)] text-[var(--z-text-muted)] cursor-pointer"
                      aria-label={t("Remove choice")}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <div className="flex items-center justify-between pt-1">
                {pollOptions.length < 4 ? (
                  <button
                    type="button"
                    onClick={() => setPollOptions([...pollOptions, ""])}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--z-accent)] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add choice
                  </button>
                ) : (
                  <span className="text-xs text-[var(--z-text-muted)]">
                    {t("Max 4 choices")}
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-xs text-[var(--z-text-muted)]">
                  <span>{t("Duration:")}</span>
                  <select
                    value={pollDuration}
                    onChange={(e) => setPollDuration(Number(e.target.value))}
                    className="bg-[var(--z-bg)] border border-[var(--z-border)] rounded-md px-2 py-1 text-xs text-[var(--z-text)] outline-none"
                  >
                    <option value={6}>{t("6 hours")}</option>
                    <option value={24}>{t("1 day")}</option>
                    <option value={72}>{t("3 days")}</option>
                    <option value={168}>{t("7 days")}</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Embedded quote post */}
          {quotedPost && (
            <div className="mt-2 rounded-2xl border border-[var(--z-border)] p-3 text-sm bg-[var(--z-surface)]/40">
              <div className="flex items-center gap-1.5 mb-1">
                <UserAvatar
                  handle={quotedPost.author.handle}
                  displayName={quotedPost.author.displayName}
                  avatarUrl={quotedPost.author.avatarUrl}
                  accent={quotedPost.author.avatarAccent}
                  size="xs"
                />
                <span className="font-bold text-[var(--z-text)] truncate">
                  {quotedPost.author.displayName}
                </span>
                <VerifiedBadge type={quotedPost.author.verifiedType} />
                <span className="text-[var(--z-text-muted)] truncate">
                  @{quotedPost.author.handle} ·{" "}
                  {formatRelativeTime(quotedPost.createdAt)}
                </span>
              </div>
              <p className="text-[var(--z-text)] line-clamp-3 leading-snug">
                {tc(quotedPost.content)}
              </p>
              {quotedPost.mediaUrl && (
                <img
                  src={quotedPost.mediaUrl}
                  alt={quotedPost.mediaAlt || t("Quoted media")}
                  className="mt-2 rounded-xl max-h-36 w-full object-cover border border-[var(--z-border)]"
                />
              )}
            </div>
          )}

          {/* Camera roll picker */}
          {showGallery && (
            <div className="mt-2 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-3 animate-zeta-in">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-[var(--z-text)] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[var(--z-accent)]" />
                  {t("Camera Roll")}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--z-accent-soft)] text-[var(--z-accent)] text-[11px] font-semibold hover:opacity-90 cursor-pointer"
                  >
                    <Upload className="w-3 h-3" /> Upload file
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowGallery(false)}
                    className="text-[var(--z-text-muted)] hover:text-[var(--z-text)] cursor-pointer"
                    aria-label={t("Close gallery")}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {CURATED_IN_GAME_MEDIA.map((item) => (
                  <button
                    key={item.url}
                    type="button"
                    onClick={() => {
                      setMediaUrl(item.url);
                      setMediaAlt(item.alt);
                      setShowPoll(false);
                      setShowGallery(false);
                    }}
                    className="group relative aspect-video rounded-xl overflow-hidden border border-[var(--z-border)] hover:border-[var(--z-accent)] transition cursor-pointer text-left"
                  >
                    <img
                      src={item.url}
                      alt={item.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-200"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-1.5 py-1 text-[10px] font-medium text-white truncate">
                      {item.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Emoji palette */}
          {showEmojis && (
            <div className="mt-2 rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] p-2.5 animate-zeta-in">
              <div className="flex flex-wrap gap-1">
                {QUICK_EMOJIS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    onClick={() => insertEmoji(em)}
                    className="w-8 h-8 rounded-lg hover:bg-[var(--z-hover-strong)] flex items-center justify-center text-base transition cursor-pointer"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          )}

          {!compact && !parentPostId && (
            <div className="mt-1 pb-2.5 border-b border-[var(--z-border)] flex items-center gap-1.5 text-[13px] font-semibold text-[var(--z-accent)]">
              <Globe className="w-3.5 h-3.5" />
              <span>{t("Everyone on Zeta can reply")}</span>
            </div>
          )}

          {error && (
            <div className="mt-2 text-xs text-[var(--z-danger)] font-medium">
              {error}
            </div>
          )}

          {/* Action Toolbar */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center -ml-2 gap-0.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                title={t("Upload image")}
                aria-label={t("Upload image")}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)] transition cursor-pointer disabled:opacity-50"
              >
                {uploading ? (
                  <Loader2 className="w-[18px] h-[18px] animate-spin" />
                ) : (
                  <ImageIcon className="w-[18px] h-[18px]" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGallery((v) => !v);
                  setShowEmojis(false);
                }}
                title={t("Camera roll")}
                aria-label={t("Camera roll")}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                  showGallery
                    ? "bg-[var(--z-accent-soft)] text-[var(--z-accent)]"
                    : "text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                }`}
              >
                <Sparkles className="w-[18px] h-[18px]" />
              </button>
              {!parentPostId && !quotedPost && (
                <button
                  type="button"
                  onClick={() => {
                    setShowPoll((v) => !v);
                    if (!showPoll) {
                      setMediaUrl(null);
                      setShowGallery(false);
                    }
                  }}
                  title={t("Add poll")}
                  aria-label={t("Add poll")}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                    showPoll
                      ? "bg-[var(--z-accent-soft)] text-[var(--z-accent)]"
                      : "text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                  }`}
                >
                  <BarChart3 className="w-[18px] h-[18px]" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setShowEmojis((v) => !v);
                  setShowGallery(false);
                }}
                title={t("Emoji")}
                aria-label={t("Insert emoji")}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition cursor-pointer ${
                  showEmojis
                    ? "bg-[var(--z-accent-soft)] text-[var(--z-accent)]"
                    : "text-[var(--z-accent)] hover:bg-[var(--z-accent-soft)]"
                }`}
              >
                <Smile className="w-[18px] h-[18px]" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              {charCount > 0 && (
                <div className="flex items-center gap-2">
                  <div className="relative w-6 h-6 flex items-center justify-center">
                    <svg className="w-6 h-6 -rotate-90" viewBox="0 0 24 24">
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke="var(--z-border)"
                        strokeWidth="2.2"
                      />
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        fill="none"
                        stroke={
                          overLimit
                            ? "var(--z-danger)"
                            : remaining <= 20
                              ? "var(--z-gold)"
                              : "var(--z-accent)"
                        }
                        strokeWidth="2.2"
                        strokeDasharray={ringCircumference}
                        strokeDashoffset={ringCircumference * (1 - progress)}
                        strokeLinecap="round"
                      />
                    </svg>
                    {remaining <= 20 && (
                      <span
                        className={`absolute text-[9px] font-mono font-bold tabular-nums ${
                          overLimit
                            ? "text-[var(--z-danger)]"
                            : "text-[var(--z-text-muted)]"
                        }`}
                      >
                        {remaining}
                      </span>
                    )}
                  </div>
                  <div className="w-[1px] h-5 bg-[var(--z-border)]" />
                </div>
              )}

              <button
                type="button"
                onClick={() => void handleSubmit()}
                disabled={!canSubmit}
                className="px-4 py-1.5 min-h-[34px] rounded-full font-bold text-[14px] bg-[var(--z-accent)] text-[var(--z-accent-text)] hover:bg-[var(--z-accent-hover)] disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer inline-flex items-center gap-1.5"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {submitText}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
