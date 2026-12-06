"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  MailPlus,
  Send,
  Search,
  X,
  Lock,
} from "lucide-react";
import type {
  ConversationSummary,
  DirectMessageView,
  PublicUser,
  VerifiedType,
} from "@/lib/types";
import { formatFullTimestamp, formatRelativeTime } from "@/lib/format";
import { UserAvatar, VerifiedBadge } from "./ZetaIcons";
import { useI18n } from "@/lib/i18n/provider";

interface PartnerInfo {
  id: number;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  avatarAccent: string;
  verifiedType: VerifiedType;
  bio: string;
}

export function MessagesView({
  currentUser,
  conversations,
  activePartner,
  thread,
  allUsers,
  loading,
  onSelectPartner,
  onSendMessage,
  typing,
  onSelectUserProfile,
  onRequireAuth,
}: {
  currentUser: PublicUser | null;
  conversations: ConversationSummary[];
  activePartner: PartnerInfo | null;
  thread: DirectMessageView[];
  allUsers: PublicUser[];
  loading: boolean;
  onSelectPartner: (handle: string | null) => void;
  onSendMessage: (recipientHandle: string, content: string) => Promise<boolean>;
  typing: boolean;
  onSelectUserProfile: (handle: string) => void;
  onRequireAuth: () => void;
}) {
  const { t, tc } = useI18n();
  const [draft, setDraft] = useState("");
  const [filterText, setFilterText] = useState("");
  const [sending, setSending] = useState(false);
  const [showNewPicker, setShowNewPicker] = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread.length, activePartner?.handle, typing]);

  if (!currentUser) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-8 text-center">
        <div className="w-14 h-14 rounded-full bg-[var(--z-accent-soft)] text-[var(--z-accent)] flex items-center justify-center mb-4">
          <Lock className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-extrabold">{t("Welcome to your inbox")}</h1>
        <p className="text-sm text-[var(--z-text-muted)] mt-2 max-w-sm">
          {t("Drop a line, share posts and more with private conversations between you and others on Zeta.")}
        </p>
        <button
          type="button"
          onClick={onRequireAuth}
          className="mt-5 px-6 py-2.5 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
        >
          {t("Sign in")}
        </button>
      </div>
    );
  }

  const filteredConvs = conversations.filter((c) => {
    const q = filterText.trim().toLowerCase();
    if (!q) return true;
    return (
      c.partner.displayName.toLowerCase().includes(q) ||
      c.partner.handle.toLowerCase().includes(q) ||
      c.lastMessage.content.toLowerCase().includes(q)
    );
  });

  async function submitSend(e: React.FormEvent) {
    e.preventDefault();
    if (!activePartner || !draft.trim() || sending) return;
    const text = draft.trim();
    setSending(true);
    setDraft("");
    const ok = await onSendMessage(activePartner.handle, text);
    if (!ok) setDraft(text);
    setSending(false);
  }

  const pickableUsers = allUsers.filter((u) => u.id !== currentUser.id);

  return (
    <div className="flex h-[calc(100vh-56px)] sm:h-screen max-h-[100dvh] overflow-hidden">
      {/* Left Conversation List Pane */}
      <div
        className={`${
          activePartner ? "hidden lg:flex" : "flex"
        } flex-col w-full lg:w-[340px] shrink-0 border-r border-[var(--z-border)] h-full`}
      >
        <div className="px-4 h-[53px] flex items-center justify-between border-b border-[var(--z-border)] shrink-0">
          <h1 className="text-[19px] font-bold tracking-tight">{t("Messages")}</h1>
          <button
            type="button"
            onClick={() => setShowNewPicker(true)}
            title={t("New message")}
            aria-label={t("New message")}
            className="w-9 h-9 -mr-1.5 rounded-full flex items-center justify-center hover:bg-[var(--z-hover-strong)] text-[var(--z-text)] transition cursor-pointer"
          >
            <MailPlus className="w-[19px] h-[19px]" />
          </button>
        </div>

        <div className="p-3 border-b border-[var(--z-border)] shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--z-text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder={t("Search Direct Messages")}
              className="w-full h-9 pl-9 pr-3 rounded-full bg-[var(--z-surface)] border border-transparent focus:border-[var(--z-accent)] text-[13px] outline-none transition"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading && conversations.length === 0 ? (
            <div className="p-10 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
            </div>
          ) : filteredConvs.length === 0 ? (
            <div className="p-8 text-center">
              <p className="font-bold text-[16px]">{t("No conversations yet")}</p>
              <p className="text-[13px] text-[var(--z-text-muted)] mt-1">
                {t("Start a private chat with any citizen in Galrton.")}
              </p>
              <button
                type="button"
                onClick={() => setShowNewPicker(true)}
                className="mt-4 px-4 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
              >
                {t("Write a message")}
              </button>
            </div>
          ) : (
            filteredConvs.map((c) => {
              const selected = activePartner?.handle === c.partner.handle;
              return (
                <button
                  key={c.partner.id}
                  type="button"
                  onClick={() => onSelectPartner(c.partner.handle)}
                  className={`w-full px-4 py-3.5 text-left flex items-start gap-3 transition border-r-2 cursor-pointer ${
                    selected
                      ? "bg-[var(--z-surface)] border-[var(--z-accent)]"
                      : "border-transparent hover:bg-[var(--z-hover)]"
                  }`}
                >
                  <UserAvatar
                    handle={c.partner.handle}
                    displayName={c.partner.displayName}
                    avatarUrl={c.partner.avatarUrl}
                    accent={c.partner.avatarAccent}
                    size="md"
                    square={c.partner.verifiedType === "gold"}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1.5">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="font-bold text-[14px] truncate">
                          {c.partner.displayName}
                        </span>
                        <VerifiedBadge type={c.partner.verifiedType} />
                      </div>
                      <span className="text-[12px] text-[var(--z-text-muted)] shrink-0 tabular-nums">
                        {formatRelativeTime(c.lastMessage.createdAt)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p
                        className={`text-[13px] truncate ${
                          c.unreadCount > 0
                            ? "font-semibold text-[var(--z-text)]"
                            : "text-[var(--z-text-muted)]"
                        }`}
                      >
                        {c.lastMessage.senderId === currentUser.id ? t("You: ") : ""}
                        {tc(c.lastMessage.content)}
                      </p>
                      {c.unreadCount > 0 && (
                        <span className="w-2.5 h-2.5 rounded-full bg-[var(--z-accent)] shrink-0" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Chat Thread Pane */}
      <div
        className={`${
          activePartner ? "flex" : "hidden lg:flex"
        } flex-1 flex-col min-w-0 h-full`}
      >
        {!activePartner ? (
          <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
            <h2 className="text-[26px] font-extrabold tracking-tight">
              {t("Select a message")}
            </h2>
            <p className="text-[14px] text-[var(--z-text-muted)] mt-1.5 max-w-xs">
              {t("Choose from your existing conversations, or drop a new line to anyone in Galrton.")}
            </p>
            <button
              type="button"
              onClick={() => setShowNewPicker(true)}
              className="mt-5 px-6 py-2.5 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-[14px] hover:bg-[var(--z-accent-hover)] transition cursor-pointer"
            >
              {t("New message")}
            </button>
          </div>
        ) : (
          <>
            {/* Thread top bar */}
            <div className="px-4 h-[53px] flex items-center justify-between gap-3 border-b border-[var(--z-border)] shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => onSelectPartner(null)}
                  className="lg:hidden w-9 h-9 -ml-2 rounded-full flex items-center justify-center hover:bg-[var(--z-hover-strong)] cursor-pointer"
                  aria-label={t("Back to conversations")}
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectUserProfile(activePartner.handle)}
                  className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
                >
                  <UserAvatar
                    handle={activePartner.handle}
                    displayName={activePartner.displayName}
                    avatarUrl={activePartner.avatarUrl}
                    accent={activePartner.avatarAccent}
                    size="sm"
                    square={activePartner.verifiedType === "gold"}
                  />
                  <div className="min-w-0 text-left">
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-[15px] group-hover:underline truncate">
                        {activePartner.displayName}
                      </span>
                      <VerifiedBadge type={activePartner.verifiedType} />
                    </div>
                    <span className="text-[12px] text-[var(--z-text-muted)] block leading-tight">
                      @{activePartner.handle}
                    </span>
                  </div>
                </button>
              </div>

              
            </div>

            {/* Messages scroll area */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
              {/* Mini profile intro */}
              <div
                onClick={() => onSelectUserProfile(activePartner.handle)}
                className="mb-6 py-5 px-4 border-b border-[var(--z-border)] text-center hover:bg-[var(--z-hover)] rounded-xl transition cursor-pointer"
              >
                <div className="flex justify-center mb-2">
                  <UserAvatar
                    handle={activePartner.handle}
                    displayName={activePartner.displayName}
                    avatarUrl={activePartner.avatarUrl}
                    accent={activePartner.avatarAccent}
                    size="lg"
                    square={activePartner.verifiedType === "gold"}
                  />
                </div>
                <div className="font-bold text-[16px] flex items-center justify-center gap-1">
                  {activePartner.displayName}
                  <VerifiedBadge type={activePartner.verifiedType} />
                </div>
                <div className="text-[13px] text-[var(--z-text-muted)]">
                  @{activePartner.handle}
                </div>
                {activePartner.bio && (
                  <p className="text-[13px] text-[var(--z-text-muted)] mt-2 max-w-sm mx-auto leading-snug">
                    {tc(activePartner.bio)}
                  </p>
                )}
              </div>

              {thread.length === 0 ? (
                <div className="text-center text-[13px] text-[var(--z-text-muted)] py-6">
                  Say hello to {activePartner.displayName}.
                </div>
              ) : (
                thread.map((msg) => {
                  const mine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        mine ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        title={formatFullTimestamp(msg.createdAt)}
                        className={`max-w-[78%] px-3.5 py-2.5 text-[14.5px] leading-snug whitespace-pre-wrap break-words ${
                          mine
                            ? "rounded-2xl rounded-br-sm bg-[var(--z-accent)] text-[var(--z-accent-text)] font-medium"
                            : "rounded-2xl rounded-bl-sm bg-[var(--z-surface-elevated)] text-[var(--z-text)]"
                        }`}
                      >
                        {tc(msg.content)}
                      </div>
                      <span className="text-[11px] text-[var(--z-text-muted)] mt-1 px-1 tabular-nums">
                        {formatRelativeTime(msg.createdAt)}
                      </span>
                    </div>
                  );
                })
              )}
              {typing && (
                <div className="flex gap-1 px-3.5 py-3 w-fit rounded-2xl rounded-bl-sm bg-[var(--z-surface-elevated)]">
                  {[0, 1, 2].map((d) => (
                    <span
                      key={d}
                      className="w-1.5 h-1.5 rounded-full bg-[var(--z-text-muted)] animate-bounce"
                      style={{ animationDelay: `${d * 120}ms` }}
                    />
                  ))}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Message Input */}
            <form
              onSubmit={submitSend}
              className="p-3 border-t border-[var(--z-border)] shrink-0"
            >
              <div className="flex items-center gap-2 rounded-full bg-[var(--z-surface)] border border-[var(--z-border)] focus-within:border-[var(--z-accent)] pl-4 pr-1.5 py-1 transition">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={t("Start a new message")}
                  maxLength={1000}
                  className="flex-1 bg-transparent text-[14.5px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] outline-none py-1.5"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  aria-label={t("Send message")}
                  className="w-8 h-8 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] flex items-center justify-center disabled:opacity-40 hover:bg-[var(--z-accent-hover)] transition cursor-pointer shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          </>
        )}
      </div>

      {/* New Message Recipient Picker Modal */}
      {showNewPicker && (
        <div
          onClick={() => setShowNewPicker(false)}
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] overflow-hidden animate-zeta-in"
            style={{ boxShadow: "var(--z-shadow)" }}
          >
            <div className="px-4 h-12 flex items-center justify-between border-b border-[var(--z-border)]">
              <h3 className="font-bold text-[16px]">{t("New message")}</h3>
              <button
                type="button"
                onClick={() => setShowNewPicker(false)}
                className="w-8 h-8 rounded-full hover:bg-[var(--z-hover)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[380px] overflow-y-auto divide-y divide-[var(--z-border)]">
              {pickableUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    setShowNewPicker(false);
                    onSelectPartner(u.handle);
                  }}
                  className="w-full px-4 py-3 text-left flex items-center gap-3 hover:bg-[var(--z-hover)] transition cursor-pointer"
                >
                  <UserAvatar
                    handle={u.handle}
                    displayName={u.displayName}
                    avatarUrl={u.avatarUrl}
                    accent={u.avatarAccent}
                    size="md"
                    square={u.verifiedType === "gold"}
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-[14px] flex items-center gap-1 truncate">
                      {u.displayName}
                      <VerifiedBadge type={u.verifiedType} />
                    </div>
                    <div className="text-[13px] text-[var(--z-text-muted)] truncate">
                      @{u.handle}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
