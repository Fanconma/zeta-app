"use client";

import { zfetch } from "@/lib/client";

import React, { useRef, useState } from "react";
import { X, Camera, Loader2, Sparkles } from "lucide-react";
import type { PublicUser } from "@/lib/types";
import { CURATED_IN_GAME_MEDIA } from "@/lib/format";
import { UserAvatar, ZetaLogo } from "./ZetaIcons";
import { UserDirectoryRow } from "./ExploreView";
import { useI18n } from "@/lib/i18n/provider";

const ACCENT_SWATCHES = [
  "#00D1B2",
  "#0EA5E9",
  "#8B5CF6",
  "#EC4899",
  "#F97316",
  "#10B981",
  "#F59E0B",
  "#EF4444",
];

const AVATAR_PRESETS = [
  "/images/avatar-player.png",
  "/images/avatar-kora.png",
  "/images/avatar-milo.png",
  "/images/avatar-nina.png",
];

export function AuthModal({
  initialMode = "login",
  onClose,
  onSuccess,
}: {
  initialMode?: "login" | "register";
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [handle, setHandle] = useState("");
  const [email, setEmail] = useState("");
  const [bio, setBio] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { identifier, password }
          : { displayName, handle, email, password, bio };

      const res = await zfetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("Authentication failed"));
        return;
      }
      onSuccess(data.user);
      onClose();
    } catch {
      setError(t("Network error while connecting to Zeta node"));
    } finally {
      setLoading(false);
    }
  }

  async function continueAsSaved() {
    setLoading(true);
    setError(null);
    try {
      const res = await zfetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ switchHandle: "player_one" }),
      });
      const data = await res.json();
      if (res.ok && data.user) {
        onSuccess(data.user);
        onClose();
      } else {
        setError(data.error || t("Could not sign in"));
      }
    } catch {
      setError(t("Network error"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] p-6 relative animate-zeta-in max-h-[92vh] overflow-y-auto"
        style={{ boxShadow: "var(--z-shadow)" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("Close")}
          className="absolute top-3.5 left-3.5 w-9 h-9 rounded-full hover:bg-[var(--z-hover-strong)] flex items-center justify-center cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex justify-center mb-4">
          <ZetaLogo className="w-9 h-9 text-[var(--z-text)]" accent />
        </div>

        <h2 className="text-[24px] font-extrabold tracking-tight text-center">
          {mode === "login" ? t("Sign in to Zeta") : t("Create your Zeta account")}
        </h2>
        <p className="text-[13px] text-[var(--z-text-muted)] text-center mt-1">
          {t("Join the conversation in Galrton")}
        </p>

        {/* Saved account */}
        <button
          type="button"
          disabled={loading}
          onClick={() => void continueAsSaved()}
          className="mt-5 w-full py-2.5 px-4 rounded-full bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] font-bold text-[14px] hover:opacity-90 transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          {t("Continue as Sam Rivera")}
        </button>

        <div className="my-4 flex items-center gap-3 text-xs text-[var(--z-text-muted)]">
          <div className="h-[1px] flex-1 bg-[var(--z-border)]" />
          <span>{t("or")}</span>
          <div className="h-[1px] flex-1 bg-[var(--z-border)]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <div>
                <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
                  {t("Display name")}
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t("e.g. Jordan Kai")}
                  className="w-full h-11 px-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
                  {t("Handle")}
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--z-text-muted)]">
                    @
                  </span>
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={handle}
                    onChange={(e) =>
                      setHandle(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "")
                      )
                    }
                    placeholder={t("jordan_k")}
                    className="w-full h-11 pl-8 pr-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
                  {t("Email")}
                </label>
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t("jordan@zmail.net")}
                  className="w-full h-11 px-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
                />
              </div>
            </>
          )}

          {mode === "login" && (
            <div>
              <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
                {t("Handle or email")}
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t("Email or @handle")}
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
              {t("Password")}
            </label>
            <input
              type="password"
              required
              minLength={mode === "register" ? 6 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={
                mode === "login" ? t("Password") : t("At least 6 characters")
              }
              className="w-full h-11 px-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
            />
          </div>

          {mode === "register" && (
            <div>
              <label className="text-xs font-medium text-[var(--z-text-muted)] block mb-1">
                {t("Bio (optional)")}
              </label>
              <input
                type="text"
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t("Tell Galrton about yourself")}
                className="w-full h-11 px-3.5 rounded-lg bg-[var(--z-bg)] border border-[var(--z-border)] focus:border-[var(--z-accent)] text-[15px] outline-none"
              />
            </div>
          )}

          {error && (
            <p className="text-xs font-medium text-[var(--z-danger)] pt-0.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-[15px] hover:bg-[var(--z-accent-hover)] transition cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {mode === "login" ? t("Sign in") : t("Create account")}
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[var(--z-text-muted)]">
          {mode === "login" ? (
            <>
              Don&apos;t have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setError(null);
                }}
                className="text-[var(--z-accent)] font-semibold hover:underline cursor-pointer"
              >
                {t("Sign up")}
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError(null);
                }}
                className="text-[var(--z-accent)] font-semibold hover:underline cursor-pointer"
              >
                {t("Sign in")}
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export function EditProfileModal({
  user,
  onClose,
  onSaved,
}: {
  user: PublicUser;
  onClose: () => void;
  onSaved: (updated: PublicUser) => void;
}) {
  const { t } = useI18n();
  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [location, setLocation] = useState(user.location);
  const [website, setWebsite] = useState(user.website);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user.avatarUrl);
  const [bannerUrl, setBannerUrl] = useState<string | null>(user.bannerUrl);
  const [avatarAccent, setAvatarAccent] = useState(user.avatarAccent);
  const [saving, setSaving] = useState(false);
  const [uploadingKind, setUploadingKind] = useState<"avatar" | "banner" | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const avatarInput = useRef<HTMLInputElement>(null);
  const bannerInput = useRef<HTMLInputElement>(null);

  async function uploadAsset(
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "avatar" | "banner"
  ) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingKind(kind);
    setError(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await zfetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("Upload failed"));
        return;
      }
      if (kind === "avatar") setAvatarUrl(data.url);
      else setBannerUrl(data.url);
    } catch {
      setError(t("Upload failed"));
    } finally {
      setUploadingKind(null);
    }
  }

  async function handleSave() {
    if (!displayName.trim()) {
      setError(t("Name cannot be empty"));
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const res = await zfetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: displayName.trim(),
          bio: bio.trim(),
          location: location.trim(),
          website: website.trim(),
          avatarUrl,
          bannerUrl,
          avatarAccent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || t("Could not save profile"));
        return;
      }
      onSaved(data.user);
      onClose();
    } catch {
      setError(t("Network error while saving profile"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[560px] rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] overflow-hidden animate-zeta-in max-h-[90vh] flex flex-col"
        style={{ boxShadow: "var(--z-shadow)" }}
      >
        <div className="px-4 h-[53px] flex items-center justify-between border-b border-[var(--z-border)] shrink-0">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 -ml-2 rounded-full hover:bg-[var(--z-hover-strong)] flex items-center justify-center cursor-pointer"
              aria-label={t("Close")}
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-[19px] font-bold">{t("Edit profile")}</h2>
          </div>
          <button
            type="button"
            disabled={saving || uploadingKind !== null}
            onClick={() => void handleSave()}
            className="px-4 py-1.5 rounded-full bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] font-bold text-[14px] hover:opacity-90 disabled:opacity-50 cursor-pointer inline-flex items-center gap-1.5"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Save
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pb-6">
          {/* Banner preview */}
          <input
            ref={bannerInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => void uploadAsset(e, "banner")}
            className="hidden"
          />
          <input
            ref={avatarInput}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => void uploadAsset(e, "avatar")}
            className="hidden"
          />
          <div
            className="relative w-full aspect-[3/1] max-h-[175px] bg-[var(--z-surface)] flex items-center justify-center overflow-hidden"
            style={
              !bannerUrl
                ? {
                    background: `linear-gradient(120deg, ${avatarAccent}55 0%, var(--z-surface) 60%)`,
                  }
                : undefined
            }
          >
            {bannerUrl && (
              <img
                src={bannerUrl}
                alt={t("Banner preview")}
                className="w-full h-full object-cover opacity-80"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center gap-3 bg-black/25">
              <button
                type="button"
                onClick={() => bannerInput.current?.click()}
                className="w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer"
                title={t("Upload banner")}
              >
                {uploadingKind === "banner" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Camera className="w-4 h-4" />
                )}
              </button>
              {bannerUrl && (
                <button
                  type="button"
                  onClick={() => setBannerUrl(null)}
                  className="w-10 h-10 rounded-full bg-black/65 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer"
                  title={t("Remove banner")}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Avatar preview */}
          <div className="px-4 -mt-12 mb-4 relative z-10 flex items-end justify-between">
            <div className="relative rounded-full p-1 bg-[var(--z-bg)]">
              <UserAvatar
                handle={user.handle}
                displayName={displayName || user.displayName}
                avatarUrl={avatarUrl}
                accent={avatarAccent}
                size="lg"
                className="!w-24 !h-24 !text-2xl"
              />
              <button
                type="button"
                onClick={() => avatarInput.current?.click()}
                className="absolute inset-1 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition cursor-pointer"
                title={t("Upload avatar")}
              >
                {uploadingKind === "avatar" ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Camera className="w-5 h-5" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              {AVATAR_PRESETS.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setAvatarUrl(src)}
                  className={`w-7 h-7 rounded-full overflow-hidden border-2 cursor-pointer ${
                    avatarUrl === src
                      ? "border-[var(--z-accent)]"
                      : "border-transparent opacity-75 hover:opacity-100"
                  }`}
                  title={t("Use preset portrait")}
                >
                  <img src={src} alt="Preset" className="w-full h-full object-cover" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAvatarUrl(null)}
                className={`w-7 h-7 rounded-full text-[10px] font-bold text-white border-2 cursor-pointer flex items-center justify-center ${
                  avatarUrl === null
                    ? "border-[var(--z-accent)]"
                    : "border-transparent opacity-75 hover:opacity-100"
                }`}
                style={{ backgroundColor: avatarAccent }}
                title={t("Use monogram initials")}
              >
                {t("AZ")}
              </button>
            </div>
          </div>

          <div className="px-4 space-y-4">
            {error && (
              <p className="text-xs text-[var(--z-danger)] font-medium">{error}</p>
            )}

            <div className="rounded-lg border border-[var(--z-border)] focus-within:border-[var(--z-accent)] px-3 py-2 transition">
              <div className="flex justify-between text-xs text-[var(--z-text-muted)]">
                <span>{t("Name")}</span>
                <span className="tabular-nums">{displayName.length} / 50</span>
              </div>
              <input
                type="text"
                maxLength={50}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full bg-transparent text-[15px] text-[var(--z-text)] outline-none mt-0.5"
              />
            </div>

            <div className="rounded-lg border border-[var(--z-border)] focus-within:border-[var(--z-accent)] px-3 py-2 transition">
              <div className="flex justify-between text-xs text-[var(--z-text-muted)]">
                <span>{t("Bio")}</span>
                <span className="tabular-nums">{bio.length} / 160</span>
              </div>
              <textarea
                rows={3}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-transparent text-[15px] text-[var(--z-text)] outline-none mt-0.5 resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-lg border border-[var(--z-border)] focus-within:border-[var(--z-accent)] px-3 py-2 transition">
                <div className="text-xs text-[var(--z-text-muted)]">{t("Location")}</div>
                <input
                  type="text"
                  maxLength={60}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t("Eastside, Galrton")}
                  className="w-full bg-transparent text-[14px] text-[var(--z-text)] outline-none mt-0.5"
                />
              </div>
              <div className="rounded-lg border border-[var(--z-border)] focus-within:border-[var(--z-accent)] px-3 py-2 transition">
                <div className="text-xs text-[var(--z-text-muted)]">{t("Website")}</div>
                <input
                  type="text"
                  maxLength={100}
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder={t("yoursite.net")}
                  className="w-full bg-transparent text-[14px] text-[var(--z-text)] outline-none mt-0.5"
                />
              </div>
            </div>

            {/* Banner presets */}
            <div>
              <div className="text-xs text-[var(--z-text-muted)] mb-1.5">
                {t("Quick banner presets")}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {CURATED_IN_GAME_MEDIA.slice(0, 4).map((m) => (
                  <button
                    key={m.url}
                    type="button"
                    onClick={() => setBannerUrl(m.url)}
                    className={`aspect-[16/7] rounded-lg overflow-hidden border-2 cursor-pointer ${
                      bannerUrl === m.url
                        ? "border-[var(--z-accent)]"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={m.url}
                      alt={m.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Accent badge color */}
            <div>
              <div className="text-xs text-[var(--z-text-muted)] mb-1.5">
                {t("Badge color")}
              </div>
              <div className="flex items-center gap-2">
                {ACCENT_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setAvatarAccent(hex)}
                    className={`w-7 h-7 rounded-full cursor-pointer transition ${
                      avatarAccent === hex
                        ? "ring-2 ring-offset-2 ring-offset-[var(--z-bg)] ring-[var(--z-text)] scale-110"
                        : "opacity-80 hover:opacity-100"
                    }`}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color ${hex}`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ConnectionsModal({
  handle,
  initialTab,
  followers,
  following,
  loading,
  currentUser,
  onClose,
  onSelectUser,
  onFollowToggle,
}: {
  handle: string;
  initialTab: "followers" | "following";
  followers: PublicUser[];
  following: PublicUser[];
  loading: boolean;
  currentUser: PublicUser | null;
  onClose: () => void;
  onSelectUser: (handle: string) => void;
  onFollowToggle: (handle: string) => void;
}) {
  const { t } = useI18n();
  const [tab, setTab] = useState<"followers" | "following">(initialTab);
  const list = tab === "followers" ? followers : following;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] overflow-hidden animate-zeta-in max-h-[80vh] flex flex-col"
        style={{ boxShadow: "var(--z-shadow)" }}
      >
        <div className="px-4 h-12 flex items-center gap-4 border-b border-[var(--z-border)] shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 -ml-1.5 rounded-full hover:bg-[var(--z-hover)] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <span className="font-bold text-[15px]">@{handle}</span>
        </div>

        <div className="flex border-b border-[var(--z-border)] shrink-0">
          {(["followers", "following"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className="flex-1 h-11 flex items-center justify-center relative hover:bg-[var(--z-hover)] text-sm cursor-pointer capitalize"
            >
              <span
                className={
                  tab === t
                    ? "font-bold text-[var(--z-text)]"
                    : "text-[var(--z-text-muted)]"
                }
              >
                {t} ({t === "followers" ? followers.length : following.length})
              </span>
              {tab === t && (
                <span className="absolute bottom-0 h-[3px] w-16 rounded-full bg-[var(--z-accent)]" />
              )}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="p-10 flex justify-center">
              <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
            </div>
          ) : list.length === 0 ? (
            <div className="p-10 text-center text-sm text-[var(--z-text-muted)]">
              No {tab} yet.
            </div>
          ) : (
            list.map((u) => (
              <UserDirectoryRow
                key={u.id}
                user={u}
                currentUser={currentUser}
                onSelectUser={(h) => {
                  onClose();
                  onSelectUser(h);
                }}
                onFollowToggle={onFollowToggle}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export function LightboxModal({
  url,
  alt,
  onClose,
}: {
  url: string;
  alt: string;
  onClose: () => void;
}) {
  const { t } = useI18n();
  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-zeta-in"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("Close image viewer")}
        className="absolute top-4 left-4 w-10 h-10 rounded-full bg-zinc-900/90 hover:bg-zinc-800 text-white flex items-center justify-center border border-white/15 cursor-pointer"
      >
        <X className="w-5 h-5" />
      </button>
      <img
        src={url}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[82vh] rounded-xl object-contain shadow-2xl border border-white/10"
      />
      {alt && (
        <p className="mt-3 text-xs text-zinc-300 max-w-xl text-center px-4">
          {alt}
        </p>
      )}
    </div>
  );
}
