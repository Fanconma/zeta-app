"use client";

import { zfetch } from "@/lib/client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Home,
  Search,
  Bell,
  Mail,
  Bookmark,
  User,
  MoreHorizontal,
  Feather,
  X,
  LogOut,
  UserPlus,
  LogIn,
  Check,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Lock,
  Wifi,
  BatteryCharging,
  Sparkles,
  SlidersHorizontal,
  Bot,
  BadgeCheck,
  CircleEllipsis,
  Languages,
} from "lucide-react";
import type {
  ActiveTab,
  ConversationSummary,
  DirectMessageView,
  NotificationView,
  PostView,
  PublicUser,
  ThemeMode,
  TrendView,
  VerifiedType,
} from "@/lib/types";
import { formatCompactNumber } from "@/lib/format";
import { localePath, translate, type Locale } from "@/lib/i18n";
import { useI18n } from "@/lib/i18n/provider";
import { UserAvatar, VerifiedBadge, ZetaLogo } from "./ZetaIcons";
import { PostComposer } from "./PostComposer";
import { PostCard, type PostActionHandlers } from "./PostCard";
import { ThreadView } from "./ThreadView";
import { ProfileView, type ProfileTab } from "./ProfileView";
import { ExploreView } from "./ExploreView";
import { NotificationsView } from "./NotificationsView";
import { MessagesView } from "./MessagesView";
import {
  AuthModal,
  ConnectionsModal,
  EditProfileModal,
  LightboxModal,
} from "./Modals";
import {
  applyAccent,
  LiveRoomModal,
  LiveRoomsCard,
  PrimeView,
  SettingsModal,
  ZedView,
  type LiveRoom,
} from "./Extras";

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* storage unavailable */
  }
}

export interface SwitchableAccount {
  id: number;
  handle: string;
  displayName: string;
  avatarUrl: string | null;
  avatarAccent: string;
  verifiedType: string;
}

interface ZetaAppProps {
  locale: Locale;
  initialUser: PublicUser | null;
  initialPosts: PostView[];
  initialTrends: TrendView[];
  initialSuggestions: PublicUser[];
  initialUnread: { notifications: number; messages: number };
  initialSwitchable: SwitchableAccount[];
}

export function ZetaApp({
  locale,
  initialUser,
  initialPosts,
  initialTrends,
  initialSuggestions,
  initialUnread,
  initialSwitchable,
}: ZetaAppProps) {
  const { t, tc } = useI18n();
  // Core session & world state
  const [currentUser, setCurrentUser] = useState<PublicUser | null>(initialUser);
  const [switchable, setSwitchable] =
    useState<SwitchableAccount[]>(initialSwitchable);
  const [unread, setUnread] = useState(initialUnread);
  const [trends, setTrends] = useState<TrendView[]>(initialTrends);
  const [suggestions, setSuggestions] =
    useState<PublicUser[]>(initialSuggestions);
  const [allUsers, setAllUsers] = useState<PublicUser[]>([]);

  // Display preferences
  const [theme, setTheme] = useState<ThemeMode>("oled");
  const [showBrowserBar, setShowBrowserBar] = useState(false);

  // Navigation state
  const [activeTab, setActiveTab] = useState<ActiveTab>("home");
  const [navHistory, setNavHistory] = useState<
    { tab: ActiveTab; handle?: string; postId?: number }[]
  >([]);
  const [homeMode, setHomeMode] = useState<"for-you" | "following">("for-you");

  // Feed lists
  const [feedPosts, setFeedPosts] = useState<PostView[]>(initialPosts);
  const [feedLoading, setFeedLoading] = useState(false);
  const [bookmarkPosts, setBookmarkPosts] = useState<PostView[]>([]);
  const [bookmarksLoading, setBookmarksLoading] = useState(false);
  const [mediaPosts, setMediaPosts] = useState<PostView[]>([]);

  // Thread state
  const [activePostId, setActivePostId] = useState<number | null>(null);
  const [threadPost, setThreadPost] = useState<PostView | null>(null);
  const [threadAncestors, setThreadAncestors] = useState<PostView[]>([]);
  const [threadReplies, setThreadReplies] = useState<PostView[]>([]);
  const [threadLoading, setThreadLoading] = useState(false);

  // Profile state
  const [profileHandle, setProfileHandle] = useState<string>(
    initialUser?.handle ?? "player_one"
  );
  const [profileUser, setProfileUser] = useState<PublicUser | null>(null);
  const [profilePosts, setProfilePosts] = useState<PostView[]>([]);
  const [profileTab, setProfileTab] = useState<ProfileTab>("posts");
  const [profileLoading, setProfileLoading] = useState(false);

  // Explore / Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [railSearch, setRailSearch] = useState("");
  const [railResults, setRailResults] = useState<{
    users: PublicUser[];
    posts: PostView[];
  } | null>(null);
  const [railFocused, setRailFocused] = useState(false);
  const [exploreUsers, setExploreUsers] = useState<PublicUser[]>([]);
  const [explorePosts, setExplorePosts] = useState<PostView[]>([]);
  const [exploreLoading, setExploreLoading] = useState(false);

  // Notifications state
  const [notifList, setNotifList] = useState<NotificationView[]>([]);
  const [notifFilter, setNotifFilter] = useState<"all" | "mentions">("all");
  const [notifLoading, setNotifLoading] = useState(false);

  // Messages state
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeDmHandle, setActiveDmHandle] = useState<string | null>(null);
  const [activeDmPartner, setActiveDmPartner] = useState<{
    id: number;
    handle: string;
    displayName: string;
    avatarUrl: string | null;
    avatarAccent: string;
    verifiedType: VerifiedType;
    bio: string;
  } | null>(null);
  const [dmThread, setDmThread] = useState<DirectMessageView[]>([]);
  const [dmLoading, setDmLoading] = useState(false);

  // Modals & menus
  const [composeModal, setComposeModal] = useState<{
    open: boolean;
    replyTo: PostView | null;
    quotePost: PostView | null;
  }>({ open: false, replyTo: null, quotePost: null });
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "login" | "register";
  }>({ open: false, mode: "login" });
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [directorOpen, setDirectorOpen] = useState(false);
  const [liveRoom, setLiveRoom] = useState<LiveRoom | null>(null);
  const [pendingPosts, setPendingPosts] = useState<PostView[]>([]);
  const [dmTyping, setDmTyping] = useState(false);
  const [mutedHandles, setMutedHandles] = useState<string[]>([]);
  const currentUserRef = useRef<PublicUser | null>(initialUser);
  const threadIdRef = useRef<number | null>(null);
  const dmHandleRef = useRef<string | null>(null);

  useEffect(() => {
    currentUserRef.current = currentUser;
    threadIdRef.current = activeTab === "post" ? activePostId : null;
    dmHandleRef.current = activeDmHandle;
  }, [currentUser, activeTab, activePostId, activeDmHandle]);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<{ url: string; alt: string } | null>(
    null
  );
  const [connectionsModal, setConnectionsModal] = useState<{
    open: boolean;
    handle: string;
    initialTab: "followers" | "following";
    followers: PublicUser[];
    following: PublicUser[];
    loading: boolean;
  }>({
    open: false,
    handle: "",
    initialTab: "followers",
    followers: [],
    following: [],
    loading: false,
  });

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const railSearchRef = useRef<HTMLInputElement>(null);
  const railDropdownRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2800);
  }, []);

  // Theme application & persistence
  useEffect(() => {
    const saved = safeGet("zeta_theme") as ThemeMode | null;
    const savedBar = safeGet("zeta_browser_bar");
    applyAccent(safeGet("zeta_accent"));
    if (saved === "oled" || saved === "dim" || saved === "light") {
      document.documentElement.setAttribute("data-theme", saved);
    }
    queueMicrotask(() => {
      if (saved === "oled" || saved === "dim" || saved === "light") {
        setTheme(saved);
      }
      if (savedBar === "1") setShowBrowserBar(true);
    });
  }, []);

  const handleChangeTheme = useCallback((next: ThemeMode) => {
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    safeSet("zeta_theme", next);
  }, []);

  // Stamp HttpOnly session cookie cleanly on first client load
  const refreshSession = useCallback(async () => {
    try {
      const res = await zfetch("/api/auth/session", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setCurrentUser(data.user ?? null);
      if (data.unread) setUnread(data.unread);
      if (data.switchableAccounts) setSwitchable(data.switchableAccounts);
    } catch {
      // ignore offline hiccup
    }
  }, []);

  const refreshTrendsAndSuggestions = useCallback(async () => {
    try {
      const [tRes, sRes] = await Promise.all([
        zfetch("/api/trends", { cache: "no-store" }),
        zfetch("/api/users/suggestions?limit=4", { cache: "no-store" }),
      ]);
      if (tRes.ok) {
        const td = await tRes.json();
        setTrends(td.trends ?? []);
      }
      if (sRes.ok) {
        const sd = await sRes.json();
        setSuggestions(sd.users ?? []);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchFeed = useCallback(
    async (mode: "for-you" | "following" = homeMode) => {
      setFeedLoading(true);
      try {
        const res = await zfetch(`/api/posts?feed=${mode}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setFeedPosts(data.posts ?? []);
          setPendingPosts([]);
        }
      } finally {
        setFeedLoading(false);
      }
    },
    [homeMode]
  );

  const fetchBookmarks = useCallback(async () => {
    setBookmarksLoading(true);
    try {
      const res = await zfetch("/api/posts?feed=bookmarks", {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setBookmarkPosts(data.posts ?? []);
      }
    } finally {
      setBookmarksLoading(false);
    }
  }, []);

  const fetchThread = useCallback(async (postId: number) => {
    setThreadLoading(true);
    try {
      const res = await zfetch(`/api/posts/${postId}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setThreadPost(data.post ?? null);
        setThreadAncestors(data.ancestors ?? []);
        setThreadReplies(data.replies ?? []);
      } else {
        setThreadPost(null);
        setThreadAncestors([]);
        setThreadReplies([]);
      }
    } finally {
      setThreadLoading(false);
    }
  }, []);

  const fetchProfile = useCallback(
    async (handle: string, tab: ProfileTab = "posts") => {
      setProfileLoading(true);
      try {
        const res = await zfetch(
          `/api/users/${encodeURIComponent(handle)}?tab=${tab}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          setProfileUser(data.user ?? null);
          setProfilePosts(data.posts ?? []);
        } else {
          setProfileUser(null);
          setProfilePosts([]);
        }
      } finally {
        setProfileLoading(false);
      }
    },
    []
  );

  const fetchDirectoryAndMedia = useCallback(async () => {
    try {
      const [uRes, mRes] = await Promise.all([
        zfetch("/api/users/suggestions?all=1", { cache: "no-store" }),
        zfetch("/api/posts?feed=media", { cache: "no-store" }),
      ]);
      if (uRes.ok) {
        const ud = await uRes.json();
        setAllUsers(ud.users ?? []);
      }
      if (mRes.ok) {
        const md = await mRes.json();
        setMediaPosts(md.posts ?? []);
      }
    } catch {
      // ignore
    }
  }, []);

  const fetchNotifications = useCallback(
    async (filter: "all" | "mentions" = notifFilter) => {
      setNotifLoading(true);
      try {
        const res = await zfetch(`/api/notifications?filter=${filter}`, {
          cache: "no-store",
        });
        if (res.ok) {
          const data = await res.json();
          setNotifList(data.notifications ?? []);
        }
      } finally {
        setNotifLoading(false);
      }
    },
    [notifFilter]
  );

  const fetchMessages = useCallback(async (withHandle?: string | null) => {
    setDmLoading(true);
    try {
      const q = withHandle ? `?with=${encodeURIComponent(withHandle)}` : "";
      const res = await zfetch(`/api/messages${q}`, { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setConversations(data.conversations ?? []);
        setDmThread(data.messages ?? []);
        setActiveDmPartner(data.partner ?? null);
        // Recompute unread DMs locally
        const unreadSum = (data.conversations ?? []).reduce(
          (acc: number, c: ConversationSummary) => acc + c.unreadCount,
          0
        );
        setUnread((prev) => ({ ...prev, messages: unreadSum }));
      }
    } finally {
      setDmLoading(false);
    }
  }, []);

  // Mount: confirm cookie session & honor initial query params
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshSession();
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab") as ActiveTab | null;
      const userParam = params.get("user");
      const postParam = params.get("post");
      const qParam = params.get("q");

      if (postParam && Number(postParam) > 0) {
        const pid = Number(postParam);
        setActivePostId(pid);
        setActiveTab("post");
        void fetchThread(pid);
      } else if (userParam) {
        setProfileHandle(userParam);
        setActiveTab("profile");
        void fetchProfile(userParam, "posts");
      } else if (qParam) {
        setSearchQuery(qParam);
        setActiveTab("explore");
        void fetchDirectoryAndMedia();
      } else if (
        tabParam &&
        ["home", "explore", "notifications", "messages", "bookmarks", "zed", "prime"].includes(
          tabParam
        )
      ) {
        setActiveTab(tabParam);
        if (tabParam === "explore") void fetchDirectoryAndMedia();
        if (tabParam === "notifications") void fetchNotifications("all");
        if (tabParam === "messages") {
          void fetchDirectoryAndMedia();
          void fetchMessages(null);
        }
        if (tabParam === "bookmarks") void fetchBookmarks();
      }
    }, 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Close menus on outside click
  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(e.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
      if (
        railDropdownRef.current &&
        !railDropdownRef.current.contains(e.target as Node)
      ) {
        setRailFocused(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Sync shallow browser URL for clean reloads & diegetic URL bar
  const syncUrl = useCallback(
    (tab: ActiveTab, opts?: { handle?: string; postId?: number; q?: string }) => {
      const params = new URLSearchParams();
      if (tab === "profile" && opts?.handle) params.set("user", opts.handle);
      else if (tab === "post" && opts?.postId)
        params.set("post", String(opts.postId));
      else if (tab === "explore" && opts?.q) params.set("q", opts.q);
      else if (tab !== "home") params.set("tab", tab);

      const qs = params.toString();
      window.history.replaceState(null, "", qs ? `/?${qs}` : "/");
    },
    []
  );

  const pushNav = useCallback(() => {
    setNavHistory((prev) => [
      ...prev.slice(-15),
      {
        tab: activeTab,
        handle: activeTab === "profile" ? profileHandle : undefined,
        postId: activeTab === "post" ? activePostId ?? undefined : undefined,
      },
    ]);
  }, [activeTab, profileHandle, activePostId]);

  const navigateTab = useCallback(
    (tab: ActiveTab) => {
      if (tab !== activeTab) pushNav();
      setActiveTab(tab);
      setAccountMenuOpen(false);
      window.scrollTo({ top: 0, behavior: "instant" });

      if (tab === "home") {
        syncUrl("home");
        void fetchFeed(homeMode);
        void refreshTrendsAndSuggestions();
      } else if (tab === "explore") {
        syncUrl("explore", { q: searchQuery || undefined });
        void refreshTrendsAndSuggestions();
        void fetchDirectoryAndMedia();
      } else if (tab === "notifications") {
        syncUrl("notifications");
        void fetchNotifications(notifFilter);
      } else if (tab === "messages") {
        syncUrl("messages");
        void fetchDirectoryAndMedia();
        void fetchMessages(activeDmHandle);
      } else if (tab === "bookmarks") {
        syncUrl("bookmarks");
        void fetchBookmarks();
      } else if (tab === "profile") {
        const h = currentUser?.handle ?? "player_one";
        setProfileHandle(h);
        setProfileTab("posts");
        syncUrl("profile", { handle: h });
        void fetchProfile(h, "posts");
      } else {
        syncUrl(tab);
      }
    },
    [
      activeTab,
      pushNav,
      syncUrl,
      fetchFeed,
      homeMode,
      refreshTrendsAndSuggestions,
      searchQuery,
      fetchDirectoryAndMedia,
      fetchNotifications,
      notifFilter,
      fetchMessages,
      activeDmHandle,
      fetchBookmarks,
      currentUser?.handle,
      fetchProfile,
    ]
  );

  const openProfile = useCallback(
    (handle: string) => {
      const clean = handle.replace(/^@/, "").toLowerCase();
      pushNav();
      setProfileHandle(clean);
      setProfileTab("posts");
      setActiveTab("profile");
      setRailFocused(false);
      syncUrl("profile", { handle: clean });
      window.scrollTo({ top: 0, behavior: "instant" });
      void fetchProfile(clean, "posts");
    },
    [pushNav, syncUrl, fetchProfile]
  );

  const openPost = useCallback(
    (postId: number) => {
      pushNav();
      setActivePostId(postId);
      setActiveTab("post");
      setRailFocused(false);
      syncUrl("post", { postId });
      window.scrollTo({ top: 0, behavior: "instant" });
      void fetchThread(postId);
    },
    [pushNav, syncUrl, fetchThread]
  );

  const openTagOrSearch = useCallback(
    (q: string) => {
      pushNav();
      setSearchQuery(q);
      setRailSearch("");
      setRailFocused(false);
      setActiveTab("explore");
      syncUrl("explore", { q });
      window.scrollTo({ top: 0, behavior: "instant" });
      void fetchDirectoryAndMedia();
    },
    [pushNav, syncUrl, fetchDirectoryAndMedia]
  );

  const openDmWith = useCallback(
    (handle: string) => {
      if (!currentUser) {
        setAuthModal({ open: true, mode: "login" });
        return;
      }
      pushNav();
      setActiveDmHandle(handle);
      setActiveTab("messages");
      syncUrl("messages");
      void fetchDirectoryAndMedia();
      void fetchMessages(handle);
    },
    [currentUser, pushNav, syncUrl, fetchDirectoryAndMedia, fetchMessages]
  );

  const goBack = useCallback(() => {
    setNavHistory((prev) => {
      if (prev.length === 0) {
        setActiveTab("home");
        syncUrl("home");
        void fetchFeed(homeMode);
        return prev;
      }
      const next = [...prev];
      const last = next.pop()!;
      setActiveTab(last.tab);
      if (last.tab === "profile" && last.handle) {
        setProfileHandle(last.handle);
        syncUrl("profile", { handle: last.handle });
        void fetchProfile(last.handle, "posts");
      } else if (last.tab === "post" && last.postId) {
        setActivePostId(last.postId);
        syncUrl("post", { postId: last.postId });
        void fetchThread(last.postId);
      } else {
        syncUrl(last.tab);
        if (last.tab === "home") void fetchFeed(homeMode);
      }
      return next;
    });
  }, [syncUrl, fetchFeed, homeMode, fetchProfile, fetchThread]);

  // Debounced Explore search
  useEffect(() => {
    const q = searchQuery.trim();
    if (!q) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      setExploreLoading(true);
      try {
        const res = await zfetch(`/api/search?q=${encodeURIComponent(q)}`, {
          cache: "no-store",
        });
        if (!cancelled && res.ok) {
          const data = await res.json();
          setExploreUsers(data.users ?? []);
          setExplorePosts(data.posts ?? []);
        }
      } finally {
        if (!cancelled) setExploreLoading(false);
      }
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [searchQuery]);

  // Debounced right-rail quick search
  useEffect(() => {
    const q = railSearch.trim();
    if (!q) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      const res = await zfetch(`/api/search?q=${encodeURIComponent(q)}`, {
        cache: "no-store",
      });
      if (!cancelled && res.ok) {
        const data = await res.json();
        setRailResults({ users: data.users ?? [], posts: data.posts ?? [] });
      }
    }, 180);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [railSearch]);

  // Keyboard shortcuts (N = compose, / = search, Esc = close overlays)
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLightbox(null);
        setComposeModal({ open: false, replyTo: null, quotePost: null });
        setAuthModal((prev) => ({ ...prev, open: false }));
        setEditProfileOpen(false);
        setDirectorOpen(false);
        setLiveRoom(null);
        setConnectionsModal((prev) => ({ ...prev, open: false }));
        setAccountMenuOpen(false);
        setRailFocused(false);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        if (!currentUser) setAuthModal({ open: true, mode: "login" });
        else setComposeModal({ open: true, replyTo: null, quotePost: null });
      } else if (e.key === "/") {
        e.preventDefault();
        if (railSearchRef.current) {
          railSearchRef.current.focus();
        } else {
          navigateTab("explore");
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentUser, navigateTab]);

  // Message bridge for the host window
  const injectNpcPost = useCallback(
    async (handle?: string, content?: string): Promise<PostView | null> => {
      try {
        const res = await zfetch("/api/game/simulate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "npc_post", handle, content }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (typeof data.replyParentId === "number") {
          const pid = data.replyParentId as number;
          const inc = (list: PostView[]) =>
            list.map((p) =>
              p.id === pid
                ? { ...p, counts: { ...p.counts, replies: p.counts.replies + 1 } }
                : p
            );
          setFeedPosts(inc);
          setExplorePosts(inc);
          setProfilePosts(inc);
          setBookmarkPosts(inc);
          if (threadIdRef.current === pid) {
            void fetchThread(pid);
          }
          return null;
        }
        const created: PostView | null = data.post ?? null;
        if (!created) return null;
        setPendingPosts((prev) => [created, ...prev]);
        void refreshTrendsAndSuggestions();
        return created;
      } catch {
        return null;
      }
    },
    [refreshTrendsAndSuggestions, fetchThread]
  );

  // The timeline keeps moving while it is open
  useEffect(() => {
    const first = window.setTimeout(() => void injectNpcPost(), 14000);
    const t = window.setInterval(() => {
      if (document.hidden || !currentUserRef.current) return;
      void injectNpcPost();
      void refreshSession();
    }, 32000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(t);
    };
  }, [injectNpcPost, refreshSession]);

  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const msg = e.data;
      if (!msg || typeof msg !== "object") return;
      if (msg.type === "ZETA_NPC_POST") {
        void injectNpcPost(msg.handle, msg.content);
      } else if (msg.type === "ZETA_RESET") {
        void zfetch("/api/game/simulate", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reset" }),
        }).then(() => window.location.reload());
      } else if (msg.type === "ZETA_CHROME") {
        setShowBrowserBar(Boolean(msg.visible));
      } else if (msg.type === "ZETA_NAVIGATE") {
        if (msg.handle) openProfile(String(msg.handle));
        else if (msg.tag) openTagOrSearch(String(msg.tag));
        else if (msg.tab) navigateTab(msg.tab as ActiveTab);
      } else if (msg.type === "ZETA_THEME") {
        if (msg.theme === "oled" || msg.theme === "dim" || msg.theme === "light") {
          handleChangeTheme(msg.theme);
        }
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [injectNpcPost, openProfile, openTagOrSearch, navigateTab, handleChangeTheme]);

  // Helper to update a single post cleanly across ALL visible lists in memory
  const patchPostEverywhere = useCallback(
    (postId: number, updater: (p: PostView) => PostView) => {
      const apply = (list: PostView[]) =>
        list.map((p) => (p.id === postId ? updater(p) : p));
      setFeedPosts(apply);
      setBookmarkPosts(apply);
      setProfilePosts(apply);
      setExplorePosts(apply);
      setMediaPosts(apply);
      setThreadAncestors(apply);
      setThreadReplies(apply);
      setThreadPost((prev) => (prev && prev.id === postId ? updater(prev) : prev));
    },
    []
  );

  const removePostEverywhere = useCallback((postId: number) => {
    const prune = (list: PostView[]) => list.filter((p) => p.id !== postId);
    setFeedPosts(prune);
    setBookmarkPosts(prune);
    setProfilePosts(prune);
    setExplorePosts(prune);
    setMediaPosts(prune);
    setThreadReplies(prune);
    setThreadAncestors(prune);
    setThreadPost((prev) => (prev && prev.id === postId ? null : prev));
  }, []);

  const requireAuth = useCallback(() => {
    if (currentUserRef.current) {
      // Already signed in: quietly re-sync the session instead of asking again
      void refreshSession();
      showToast("Reconnecting. Try that again in a second.");
      return;
    }
    setAuthModal({ open: true, mode: "login" });
  }, [refreshSession, showToast]);

  // Post engagement mutations
  const handleLike = useCallback(
    async (postId: number) => {
      if (!currentUser) return requireAuth();
      patchPostEverywhere(postId, (p) => {
        const next = !p.viewer.liked;
        return {
          ...p,
          viewer: { ...p.viewer, liked: next },
          counts: { ...p.counts, likes: Math.max(0, p.counts.likes + (next ? 1 : -1)) },
        };
      });
      const res = await zfetch(`/api/posts/${postId}/like`, { method: "POST" });
      if (res.status === 401) {
        requireAuth();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        patchPostEverywhere(postId, (p) => ({
          ...p,
          viewer: { ...p.viewer, liked: data.liked },
          counts: { ...p.counts, likes: data.count },
        }));
      }
    },
    [currentUser, requireAuth, patchPostEverywhere]
  );

  const handleRepost = useCallback(
    async (postId: number) => {
      if (!currentUser) return requireAuth();
      patchPostEverywhere(postId, (p) => {
        const next = !p.viewer.reposted;
        return {
          ...p,
          viewer: { ...p.viewer, reposted: next },
          counts: {
            ...p.counts,
            reposts: Math.max(0, p.counts.reposts + (next ? 1 : -1)),
          },
        };
      });
      const res = await zfetch(`/api/posts/${postId}/repost`, { method: "POST" });
      if (res.status === 401) {
        requireAuth();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        patchPostEverywhere(postId, (p) => ({
          ...p,
          viewer: { ...p.viewer, reposted: data.reposted },
          counts: { ...p.counts, reposts: data.count },
        }));
        showToast(data.reposted ? t("Reposted to your followers") : t("Removed repost"));
      }
    },
    [currentUser, requireAuth, patchPostEverywhere, showToast]
  );

  const handleBookmark = useCallback(
    async (postId: number) => {
      if (!currentUser) return requireAuth();
      const res = await zfetch(`/api/posts/${postId}/bookmark`, {
        method: "POST",
      });
      if (res.status === 401) {
        requireAuth();
        return;
      }
      if (res.ok) {
        const data = await res.json();
        patchPostEverywhere(postId, (p) => ({
          ...p,
          viewer: { ...p.viewer, bookmarked: data.bookmarked },
          counts: { ...p.counts, bookmarks: data.count },
        }));
        if (!data.bookmarked) {
          setBookmarkPosts((prev) => prev.filter((p) => p.id !== postId));
        }
        showToast(
          data.bookmarked ? t("Added to your Bookmarks") : t("Removed from Bookmarks")
        );
      }
    },
    [currentUser, requireAuth, patchPostEverywhere, showToast]
  );

  const handleVote = useCallback(
    async (postId: number, optionId: string) => {
      if (!currentUser) return requireAuth();
      const res = await zfetch(`/api/posts/${postId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId }),
      });
      if (res.status === 401) return requireAuth();
      if (res.ok) {
        const data = await res.json();
        if (data.poll) {
          patchPostEverywhere(postId, (p) => ({ ...p, poll: data.poll }));
        }
      }
    },
    [currentUser, requireAuth, patchPostEverywhere]
  );

  const handleDelete = useCallback(
    async (postId: number) => {
      if (!currentUser) return requireAuth();
      const res = await zfetch(`/api/posts/${postId}`, { method: "DELETE" });
      if (res.ok) {
        removePostEverywhere(postId);
        setCurrentUser((prev) =>
          prev
            ? {
                ...prev,
                postsCount: Math.max(0, prev.postsCount - 1),
                pinnedPostId:
                  prev.pinnedPostId === postId ? null : prev.pinnedPostId,
              }
            : prev
        );
        showToast("Post deleted");
        if (activeTab === "post" && activePostId === postId) {
          goBack();
        }
      } else {
        const err = await res.json().catch(() => ({}));
        showToast(err.error || t("Could not delete post"));
      }
    },
    [currentUser, requireAuth, removePostEverywhere, showToast, activeTab, activePostId, goBack]
  );

  const handlePin = useCallback(
    async (postId: number) => {
      if (!currentUser) return requireAuth();
      const res = await zfetch(`/api/posts/${postId}/pin`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        const pinnedId: number | null = data.pinnedPostId;
        setCurrentUser((prev) =>
          prev ? { ...prev, pinnedPostId: pinnedId } : prev
        );
        if (activeTab === "profile" && profileHandle === currentUser.handle) {
          void fetchProfile(currentUser.handle, profileTab);
        }
        showToast(
          pinnedId === postId ? t("Pinned to your profile") : t("Unpinned from profile")
        );
      }
    },
    [currentUser, requireAuth, activeTab, profileHandle, profileTab, fetchProfile, showToast]
  );

  const handleFollowToggle = useCallback(
    async (handle: string) => {
      if (!currentUser) return requireAuth();
      const clean = handle.toLowerCase();
      const res = await zfetch(
        `/api/users/${encodeURIComponent(clean)}/follow`,
        { method: "POST" }
      );
      if (res.status === 401) return requireAuth();
      if (!res.ok) return;
      const data = (await res.json()) as {
        handle: string;
        following: boolean;
        followersCount: number;
      };

      const patchUserList = (list: PublicUser[]) =>
        list.map((u) =>
          u.handle === clean
            ? {
                ...u,
                isFollowing: data.following,
                followersCount: data.followersCount,
              }
            : u
        );

      setSuggestions(patchUserList);
      setAllUsers(patchUserList);
      setExploreUsers(patchUserList);
      setConnectionsModal((prev) => ({
        ...prev,
        followers: patchUserList(prev.followers),
        following: patchUserList(prev.following),
      }));
      setNotifList((prev) =>
        prev.map((n) =>
          n.actor.handle === clean
            ? { ...n, actor: { ...n.actor, isFollowing: data.following } }
            : n
        )
      );
      setProfileUser((prev) => {
        if (!prev) return prev;
        if (prev.handle === clean) {
          return {
            ...prev,
            isFollowing: data.following,
            followersCount: data.followersCount,
          };
        }
        if (prev.id === currentUser.id) {
          return {
            ...prev,
            followingCount: Math.max(
              0,
              prev.followingCount + (data.following ? 1 : -1)
            ),
          };
        }
        return prev;
      });
      setCurrentUser((prev) =>
        prev
          ? {
              ...prev,
              followingCount: Math.max(
                0,
                prev.followingCount + (data.following ? 1 : -1)
              ),
            }
          : prev
      );

      const patchPostAuthors = (list: PostView[]) =>
        list.map((p) =>
          p.author.handle === clean
            ? { ...p, author: { ...p.author, isFollowing: data.following } }
            : p
        );
      setFeedPosts(patchPostAuthors);
      setExplorePosts(patchPostAuthors);
      setProfilePosts(patchPostAuthors);
      setBookmarkPosts(patchPostAuthors);
      setThreadAncestors(patchPostAuthors);
      setThreadReplies(patchPostAuthors);
      setThreadPost((prev) =>
        prev && prev.author.handle === clean
          ? { ...prev, author: { ...prev.author, isFollowing: data.following } }
          : prev
      );

      if (activeTab === "home" && homeMode === "following") {
        void fetchFeed("following");
      }
      showToast(
        data.following ? `Following @${clean}` : `Unfollowed @${clean}`
      );
    },
    [currentUser, requireAuth, activeTab, homeMode, fetchFeed, showToast]
  );

  const handleShare = useCallback(
    (post: PostView) => {
      const virtualUrl = `https://zeta.net/${post.author.handle}/status/${post.id}`;
      navigator.clipboard?.writeText(virtualUrl).catch(() => {});
      showToast(`Copied ${virtualUrl}`);
    },
    [showToast]
  );

  const handlers: PostActionHandlers = useMemo(
    () => ({
      onOpenPost: openPost,
      onSelectUser: openProfile,
      onSelectTag: openTagOrSearch,
      onLike: (id) => void handleLike(id),
      onRepost: (id) => void handleRepost(id),
      onQuote: (post) => {
        if (!currentUser) return requireAuth();
        setComposeModal({ open: true, replyTo: null, quotePost: post });
      },
      onReply: (post) => {
        if (!currentUser) return requireAuth();
        setComposeModal({ open: true, replyTo: post, quotePost: null });
      },
      onBookmark: (id) => void handleBookmark(id),
      onVote: (id, opt) => void handleVote(id, opt),
      onDelete: (id) => void handleDelete(id),
      onPin: (id) => void handlePin(id),
      onFollowToggle: (h) => void handleFollowToggle(h),
      onMessageUser: openDmWith,
      onOpenImage: (url, alt) => setLightbox({ url, alt }),
      onShare: handleShare,
      onHide: (id) => {
        setFeedPosts((prev) => prev.filter((p) => p.id !== id));
        showToast("Thanks. You will see fewer posts like this.");
      },
      onMute: (h) => {
        setMutedHandles((prev) => (prev.includes(h) ? prev : [...prev, h]));
        showToast(`@${h} has been muted`);
      },
      onReport: () => showToast("Thanks for reporting. We will review this post."),
    }),
    [
      openPost,
      openProfile,
      openTagOrSearch,
      handleLike,
      handleRepost,
      currentUser,
      requireAuth,
      handleBookmark,
      handleVote,
      handleDelete,
      handlePin,
      handleFollowToggle,
      openDmWith,
      handleShare,
      showToast,
    ]
  );

  async function handleLogout() {
    setAccountMenuOpen(false);
    await zfetch("/api/auth/logout", { method: "POST" });
    setCurrentUser(null);
    setUnread({ notifications: 0, messages: 0 });
    setBookmarkPosts([]);
    setNotifList([]);
    setConversations([]);
    setDmThread([]);
    setActiveDmPartner(null);
    setHomeMode("for-you");
    void fetchFeed("for-you");
    void refreshTrendsAndSuggestions();
    showToast("Signed out of Zeta");
  }

  async function handleOpenConnections(
    handle: string,
    initialTab: "followers" | "following"
  ) {
    setConnectionsModal({
      open: true,
      handle,
      initialTab,
      followers: [],
      following: [],
      loading: true,
    });
    const res = await zfetch(
      `/api/users/${encodeURIComponent(handle)}/connections`,
      { cache: "no-store" }
    );
    if (res.ok) {
      const data = await res.json();
      setConnectionsModal((prev) => ({
        ...prev,
        followers: data.followers ?? [],
        following: data.following ?? [],
        loading: false,
      }));
    } else {
      setConnectionsModal((prev) => ({ ...prev, loading: false }));
    }
  }

  function handlePostCreated(created: PostView) {
    // People in Galrton notice new posts: likes and replies roll in shortly after
    window.setTimeout(async () => {
      const res = await zfetch("/api/game/simulate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "react", postId: created.id }),
      });
      if (!res.ok) return;
      const data = await res.json();
      patchPostEverywhere(created.id, (p) => ({
        ...p,
        counts: {
          ...p.counts,
          likes: data.likes ?? p.counts.likes,
          replies: p.counts.replies + (data.reply ? 1 : 0),
        },
      }));
      if (data.reply && threadIdRef.current === created.id) {
        setThreadReplies((prev) => [...prev, data.reply]);
      }
      void refreshSession();
    }, 4000 + Math.random() * 5000);

    setCurrentUser((prev) =>
      prev ? { ...prev, postsCount: prev.postsCount + 1 } : prev
    );
    if (created.parentPostId) {
      patchPostEverywhere(created.parentPostId, (p) => ({
        ...p,
        counts: { ...p.counts, replies: p.counts.replies + 1 },
      }));
      if (activeTab === "post" && activePostId === created.parentPostId) {
        setThreadReplies((prev) => [...prev, created]);
      }
    } else {
      setFeedPosts((prev) => [created, ...prev]);
      if (
        activeTab === "profile" &&
        currentUser &&
        profileHandle === currentUser.handle &&
        (profileTab === "posts" || profileTab === "replies")
      ) {
        setProfilePosts((prev) => [created, ...prev]);
      }
    }
    if (created.content.includes("#")) {
      void refreshTrendsAndSuggestions();
    }
  }

  // Virtual address bar path
  const virtualUrl = useMemo(() => {
    if (activeTab === "profile") return `https://zeta.net/${profileHandle}`;
    if (activeTab === "post" && activePostId)
      return `https://zeta.net/${threadPost?.author.handle ?? "post"}/status/${activePostId}`;
    if (activeTab === "explore")
      return searchQuery
        ? `https://zeta.net/search?q=${encodeURIComponent(searchQuery)}`
        : "https://zeta.net/explore";
    if (activeTab === "notifications") return "https://zeta.net/notifications";
    if (activeTab === "messages")
      return activeDmHandle
        ? `https://zeta.net/messages/${activeDmHandle}`
        : "https://zeta.net/messages";
    if (activeTab === "bookmarks") return "https://zeta.net/i/bookmarks";
    return "https://zeta.net/home";
  }, [activeTab, profileHandle, activePostId, threadPost?.author.handle, searchQuery, activeDmHandle]);

  const navItems: {
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
    badge?: number;
  }[] = [
    { id: "home", label: t("Home"), icon: Home },
    { id: "explore", label: t("Explore"), icon: Search },
    {
      id: "notifications",
      label: t("Notifications"),
      icon: Bell,
      badge: unread.notifications,
    },
    { id: "messages", label: t("Messages"), icon: Mail, badge: unread.messages },
    { id: "zed", label: t("Zed"), icon: Bot },
    { id: "bookmarks", label: t("Bookmarks"), icon: Bookmark },
    { id: "prime", label: t("Prime"), icon: BadgeCheck },
    { id: "profile", label: t("Profile"), icon: User },
  ];

  const isMessagesLayout = activeTab === "messages";

  return (
    <div className="min-h-screen bg-[var(--z-bg)] text-[var(--z-text)] flex flex-col">
      {/* Optional browser chrome */}
      {showBrowserBar && (
        <div className="sticky top-0 z-40 h-9 px-3 bg-[var(--z-surface)] border-b border-[var(--z-border)] flex items-center justify-between gap-3 text-xs select-none">
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
            <div className="w-2" />
            <button
              type="button"
              onClick={goBack}
              className="p-1 rounded hover:bg-[var(--z-hover-strong)] text-[var(--z-text-muted)] cursor-pointer"
              aria-label={t("Browser back")}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled
              className="p-1 rounded text-[var(--z-text-muted)] opacity-40"
              aria-label={t("Browser forward")}
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void fetchFeed(homeMode)}
              className="p-1 rounded hover:bg-[var(--z-hover-strong)] text-[var(--z-text-muted)] cursor-pointer"
              aria-label={t("Reload page")}
            >
              <RefreshCw className="w-3 h-3" />
            </button>
          </div>
          <div className="flex-1 max-w-xl h-6 rounded-full bg-[var(--z-bg)] border border-[var(--z-border)] px-3 flex items-center gap-1.5 text-[11px] font-mono text-[var(--z-text-muted)] truncate">
            <Lock className="w-3 h-3 text-[var(--z-accent)] shrink-0" />
            <span className="truncate">{virtualUrl}</span>
          </div>
          <div className="hidden sm:flex items-center gap-2.5 text-[11px] font-mono text-[var(--z-text-muted)] shrink-0">
            <span className="inline-flex items-center gap-1">
              <Wifi className="w-3.5 h-3.5 text-[var(--z-accent)]" /> GAL-FI
            </span>
            <span className="inline-flex items-center gap-1">
              <BatteryCharging className="w-3.5 h-3.5" /> 84%
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              window.location.href = localePath(locale === "zh" ? "en" : "zh");
            }}
            title={t("Language")}
            aria-label={t("Language")}
            className="shrink-0 h-6 px-2 rounded-full border border-[var(--z-border)] text-[11px] font-semibold text-[var(--z-text-muted)] hover:bg-[var(--z-hover-strong)] hover:text-[var(--z-text)] transition cursor-pointer"
          >
            {locale === "zh" ? "English" : "中文"}
          </button>
        </div>
      )}

      {/* Main 3-Column Classic Layout */}
      <div className="w-full max-w-[1265px] mx-auto flex justify-center flex-1 pb-14 sm:pb-0">
        {/* LEFT SIDEBAR — locked in place while center timeline scrolls */}
        <header
          className={`hidden sm:flex flex-col justify-between shrink-0 self-start w-[72px] xl:w-[260px] px-2 xl:px-3 py-2 sticky ${
            showBrowserBar
              ? "top-9 h-[calc(100dvh-36px)]"
              : "top-0 h-[100dvh]"
          } overflow-y-auto select-none`}
        >
          <div className="flex flex-col items-center xl:items-stretch gap-1">
            {/* Brand Logo */}
            <div className="xl:px-1 mb-1">
              <button
                type="button"
                onClick={() => navigateTab("home")}
                title={t("Zeta Home")}
                aria-label={t("Zeta Home")}
                className="w-12 h-12 rounded-full hover:bg-[var(--z-hover-strong)] flex items-center justify-center transition cursor-pointer"
              >
                <ZetaLogo className="w-7 h-7 text-[var(--z-text)]" accent />
              </button>
            </div>

            {/* Primary Nav */}
            <nav aria-label={t("Primary")} className="flex flex-col items-center xl:items-stretch gap-0.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeTab === item.id &&
                  (item.id !== "profile" ||
                    !currentUser ||
                    profileHandle === currentUser.handle);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTab(item.id)}
                    className="group flex items-center xl:w-fit cursor-pointer"
                  >
                    <span className="flex items-center gap-4 px-3 xl:pr-6 h-12 rounded-full group-hover:bg-[var(--z-hover-strong)] transition whitespace-nowrap">
                      <span className="relative flex items-center justify-center">
                        <Icon
                          className={`w-[25px] h-[25px] ${
                            isActive ? "text-[var(--z-text)]" : "text-[var(--z-text)]"
                          }`}
                          strokeWidth={isActive ? 2.5 : 1.85}
                        />
                        {item.badge !== undefined && item.badge > 0 && (
                          <span className="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] text-[10px] font-extrabold flex items-center justify-center tabular-nums leading-none">
                            {item.badge > 99 ? "99+" : item.badge}
                          </span>
                        )}
                      </span>
                      <span
                        className={`hidden xl:inline text-[19px] leading-6 tracking-[-0.01em] ${
                          isActive ? "font-bold" : "font-normal"
                        }`}
                      >
                        {item.label}
                      </span>
                    </span>
                  </button>
                );
              })}

              {/* More */}
              <button
                type="button"
                onClick={() => setDirectorOpen(true)}
                className="group flex items-center xl:w-fit cursor-pointer"
              >
                <span className="flex items-center gap-4 px-3 xl:pr-6 h-12 rounded-full group-hover:bg-[var(--z-hover-strong)] transition whitespace-nowrap">
                  <CircleEllipsis className="w-[25px] h-[25px]" strokeWidth={1.85} />
                  <span className="hidden xl:inline text-[19px] leading-6 tracking-[-0.01em] font-normal">
                    {t("More")}
                  </span>
                </span>
              </button>

              {/* Language switch */}
              <button
                type="button"
                onClick={() => {
                  window.location.href = localePath(locale === "zh" ? "en" : "zh");
                }}
                title={t("Language")}
                aria-label={t("Language")}
                className="group flex items-center xl:w-fit cursor-pointer"
              >
                <span className="flex items-center gap-4 px-3 xl:pr-6 h-12 rounded-full group-hover:bg-[var(--z-hover-strong)] transition whitespace-nowrap">
                  <Languages className="w-[25px] h-[25px]" strokeWidth={1.85} />
                  <span className="hidden xl:inline text-[19px] leading-6 tracking-[-0.01em] font-normal">
                    {t("Language")}
                    <span className="ml-2 text-[13px] text-[var(--z-text-muted)]">
                      {locale === "zh" ? "English" : "中文"}
                    </span>
                  </span>
                </span>
              </button>
            </nav>

            {/* Primary Post CTA Button */}
            <div className="mt-4 xl:pr-4 w-full flex justify-center xl:block">
              <button
                type="button"
                onClick={() => {
                  if (!currentUser) requireAuth();
                  else
                    setComposeModal({
                      open: true,
                      replyTo: null,
                      quotePost: null,
                    });
                }}
                aria-label={t("New post")}
                className="w-12 h-12 xl:w-full xl:h-[50px] rounded-full bg-[var(--z-accent)] hover:bg-[var(--z-accent-hover)] text-[var(--z-accent-text)] font-bold text-[16px] flex items-center justify-center transition shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Feather className="w-5 h-5 xl:hidden stroke-[2.3]" />
                <span className="hidden xl:inline">{t("Post")}</span>
              </button>
            </div>
          </div>

          {/* Bottom User Switcher Pill */}
          <div className="relative pb-1" ref={accountMenuRef}>
            {accountMenuOpen && (
              <div
                className="absolute bottom-[68px] left-0 w-[268px] rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] py-2 z-40 animate-zeta-in"
                style={{ boxShadow: "var(--z-shadow)" }}
              >
                
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setAuthModal({ open: true, mode: "login" });
                  }}
                  className="w-full px-3.5 py-2 text-left text-[13px] font-semibold hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                >
                  <LogIn className="w-4 h-4 text-[var(--z-text-muted)]" />
                  {t("Add an existing account")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    setAuthModal({ open: true, mode: "register" });
                  }}
                  className="w-full px-3.5 py-2 text-left text-[13px] font-semibold hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[var(--z-text-muted)]" />
                  {t("Create new account")}
                </button>
                {currentUser && (
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="w-full px-3.5 py-2 text-left text-[13px] font-semibold text-[var(--z-danger)] hover:bg-[var(--z-hover)] flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    Log out @{currentUser.handle}
                  </button>
                )}
              </div>
            )}

            {currentUser ? (
              <button
                type="button"
                onClick={() => setAccountMenuOpen((v) => !v)}
                className="w-12 h-12 xl:w-full xl:h-auto xl:p-2.5 rounded-full hover:bg-[var(--z-hover-strong)] flex items-center justify-center xl:justify-between gap-2.5 transition cursor-pointer mx-auto"
                aria-label={t("Account menu")}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar
                    handle={currentUser.handle}
                    displayName={currentUser.displayName}
                    avatarUrl={currentUser.avatarUrl}
                    accent={currentUser.avatarAccent}
                    size="md"
                    square={currentUser.verifiedType === "gold"}
                  />
                  <div className="hidden xl:block text-left min-w-0">
                    <div className="text-[14px] font-bold leading-4 truncate flex items-center gap-1">
                      {currentUser.displayName}
                      <VerifiedBadge type={currentUser.verifiedType} />
                    </div>
                    <div className="text-[13px] text-[var(--z-text-muted)] truncate mt-0.5">
                      @{currentUser.handle}
                    </div>
                  </div>
                </div>
                <MoreHorizontal className="hidden xl:block w-4 h-4 text-[var(--z-text-muted)] shrink-0" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: "login" })}
                className="w-12 h-12 xl:w-full xl:h-11 rounded-full border border-[var(--z-border)] hover:bg-[var(--z-hover-strong)] flex items-center justify-center gap-2 font-bold text-sm transition cursor-pointer mx-auto"
              >
                <LogIn className="w-4 h-4" />
                <span className="hidden xl:inline">{t("Sign in")}</span>
              </button>
            )}
          </div>
        </header>

        {/* CENTER FEED COLUMN (expands for 2-pane Messages) */}
        <main
          className={`min-w-0 border-x border-[var(--z-border)] min-h-screen ${
            isMessagesLayout
              ? "flex-1 max-w-[960px]"
              : "w-full max-w-[600px]"
          }`}
        >
          {/* Mobile compact top brand header on Home */}
          {activeTab === "home" && (
            <div
              className="sm:hidden flex items-center justify-between px-4 h-12 border-b border-[var(--z-border)] sticky top-0 z-20 backdrop-blur-md"
              style={{ backgroundColor: "var(--z-bg-translucent)" }}
            >
              <button
                type="button"
                onClick={() => {
                  if (currentUser) openProfile(currentUser.handle);
                  else requireAuth();
                }}
              >
                {currentUser ? (
                  <UserAvatar
                    handle={currentUser.handle}
                    displayName={currentUser.displayName}
                    avatarUrl={currentUser.avatarUrl}
                    accent={currentUser.avatarAccent}
                    size="sm"
                  />
                ) : (
                  <LogIn className="w-5 h-5 text-[var(--z-accent)]" />
                )}
              </button>
              <ZetaLogo className="w-6 h-6" accent />
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = localePath(locale === "zh" ? "en" : "zh");
                  }}
                  aria-label={t("Language")}
                  className="h-6 px-2 rounded-full border border-[var(--z-border)] text-[11px] font-semibold text-[var(--z-text-muted)] cursor-pointer"
                >
                  {locale === "zh" ? "English" : "中文"}
                </button>
                <button
                  type="button"
                  onClick={() => setDirectorOpen(true)}
                  aria-label={t("Display settings")}
                >
                  <SlidersHorizontal className="w-5 h-5 text-[var(--z-text-muted)]" />
                </button>
              </div>
            </div>
          )}

          {/* HOME FEED */}
          {activeTab === "home" && (
            <div>
              <div
                className={`sticky ${
                  showBrowserBar ? "top-9" : "top-12 sm:top-0"
                } z-20 flex border-b border-[var(--z-border)] backdrop-blur-md`}
                style={{ backgroundColor: "var(--z-bg-translucent)" }}
              >
                {(
                  [
                    { id: "for-you", label: t("For you") },
                    { id: "following", label: t("Following") },
                  ] as const
                ).map((t) => {
                  const active = homeMode === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setHomeMode(t.id);
                        void fetchFeed(t.id);
                      }}
                      className="flex-1 h-[52px] hover:bg-[var(--z-hover)] transition flex items-center justify-center relative cursor-pointer text-[15px]"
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

              {/* Inline Composer */}
              <div className="hidden sm:block">
                <PostComposer
                  currentUser={currentUser}
                  onCreated={handlePostCreated}
                  onRequireAuth={requireAuth}
                  onToast={showToast}
                />
              </div>

              {pendingPosts.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setFeedPosts((prev) => [
                      ...pendingPosts,
                      ...prev.filter((p) => !pendingPosts.some((n) => n.id === p.id)),
                    ]);
                    setPendingPosts([]);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="w-full py-3 text-[15px] text-[var(--z-accent)] hover:bg-[var(--z-hover)] border-b border-[var(--z-border)] transition cursor-pointer"
                >
                  {t("Show {count} new posts", { count: pendingPosts.length })}
                </button>
              )}

              {/* Timeline Stream */}
              {feedLoading && feedPosts.length === 0 ? (
                <div className="p-12 flex justify-center">
                  <div className="w-7 h-7 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
                </div>
              ) : feedPosts.length === 0 ? (
                <div className="py-16 px-8 text-center">
                  <p className="text-xl font-extrabold">
                    {homeMode === "following"
                      ? currentUser
                        ? t("Your Following feed is quiet")
                        : t("Sign in to see who you follow")
                      : t("No posts yet")}
                  </p>
                  <p className="text-sm text-[var(--z-text-muted)] mt-1.5 max-w-xs mx-auto">
                    {homeMode === "following"
                      ? t("Follow Galrton citizens from Explore or Who to follow to see their latest updates here.")
                      : t("Be the first to publish a signal on Zeta.")}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      currentUser ? navigateTab("explore") : requireAuth()
                    }
                    className="mt-4 px-5 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
                  >
                    {currentUser ? t("Browse Directory") : "Sign in"}
                  </button>
                </div>
              ) : (
                <div>
                  {feedPosts
                    .filter((p) => !mutedHandles.includes(p.author.handle))
                    .map((post) => (
                    <PostCard
                      key={`${homeMode}-${post.id}`}
                      post={post}
                      currentUser={currentUser}
                      handlers={handlers}
                    />
                  ))}
                  <div className="py-10 px-6 text-center text-xs text-[var(--z-text-muted)] flex flex-col items-center gap-2">
                    <span>{t("You're all caught up on Galrton.")}</span>
                    
                  </div>
                </div>
              )}
            </div>
          )}

          {/* EXPLORE & SEARCH */}
          {activeTab === "explore" && (
            <ExploreView
              query={searchQuery}
              onQueryChange={(v) => {
                setSearchQuery(v);
                if (!v.trim()) {
                  setExploreUsers([]);
                  setExplorePosts([]);
                }
                syncUrl("explore", { q: v || undefined });
              }}
              trends={trends}
              searchUsers={exploreUsers}
              searchPosts={explorePosts}
              allUsers={allUsers}
              mediaPosts={mediaPosts}
              loading={exploreLoading}
              currentUser={currentUser}
              handlers={handlers}
              onSelectTrend={(tag) => {
                setSearchQuery(tag);
                syncUrl("explore", { q: tag });
              }}
              onClearSearch={() => {
                setSearchQuery("");
                setExploreUsers([]);
                setExplorePosts([]);
                syncUrl("explore");
              }}
            />
          )}

          {/* NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <NotificationsView
              notifications={notifList}
              filter={notifFilter}
              loading={notifLoading}
              currentUser={currentUser}
              onChangeFilter={(f) => {
                setNotifFilter(f);
                void fetchNotifications(f);
              }}
              onMarkAllRead={async () => {
                const res = await zfetch("/api/notifications", {
                  method: "PATCH",
                });
                if (res.ok) {
                  setNotifList((prev) =>
                    prev.map((n) => ({ ...n, isRead: true }))
                  );
                  setUnread((prev) => ({ ...prev, notifications: 0 }));
                  showToast("All notifications marked as read");
                }
              }}
              onSelectUser={openProfile}
              onOpenPost={openPost}
              onFollowToggle={(h) => void handleFollowToggle(h)}
              onRequireAuth={requireAuth}
            />
          )}

          {/* MESSAGES */}
          {activeTab === "messages" && (
            <MessagesView
              currentUser={currentUser}
              conversations={conversations}
              activePartner={activeDmPartner}
              thread={dmThread}
              allUsers={allUsers}
              loading={dmLoading}
              onSelectPartner={(h) => {
                setActiveDmHandle(h);
                if (h) void fetchMessages(h);
                else setActiveDmPartner(null);
              }}
              onSendMessage={async (recipientHandle, content) => {
                const res = await zfetch("/api/messages", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ recipientHandle, content }),
                });
                if (!res.ok) {
                  showToast("Failed to send message");
                  return false;
                }
                const data = await res.json();
                setDmThread((prev) => [...prev, data.message]);
                void fetchMessages(recipientHandle);
                setDmTyping(true);
                window.setTimeout(async () => {
                  await zfetch("/api/game/simulate", {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "npc_dm", handle: recipientHandle }),
                  });
                  setDmTyping(false);
                  if (dmHandleRef.current) await fetchMessages(dmHandleRef.current);
                  else void refreshSession();
                }, 2200 + Math.random() * 2600);
                return true;
              }}
              typing={dmTyping}
              onSelectUserProfile={openProfile}
              onRequireAuth={requireAuth}
            />
          )}

          {/* BOOKMARKS */}
          {activeTab === "bookmarks" && (
            <div>
              <div
                className="sticky top-0 z-20 px-4 h-[53px] flex flex-col justify-center border-b border-[var(--z-border)] backdrop-blur-md"
                style={{ backgroundColor: "var(--z-bg-translucent)" }}
              >
                <h1 className="text-[19px] font-bold leading-5 tracking-tight">
                  {t("Bookmarks")}
                </h1>
                {currentUser && (
                  <span className="text-[12px] text-[var(--z-text-muted)]">
                    @{currentUser.handle}
                  </span>
                )}
              </div>

              {!currentUser ? (
                <div className="py-16 px-8 text-center">
                  <p className="text-xl font-bold">{t("Save posts for later")}</p>
                  <p className="text-sm text-[var(--z-text-muted)] mt-1">
                    {t("Sign in to bookmark posts, leads, and schematics.")}
                  </p>
                  <button
                    type="button"
                    onClick={requireAuth}
                    className="mt-4 px-5 py-2 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-sm cursor-pointer"
                  >
                    {t("Sign in")}
                  </button>
                </div>
              ) : bookmarksLoading ? (
                <div className="p-12 flex justify-center">
                  <div className="w-6 h-6 rounded-full border-2 border-[var(--z-accent)] border-t-transparent animate-spin" />
                </div>
              ) : bookmarkPosts.length === 0 ? (
                <div className="py-16 px-8 text-center">
                  <p className="text-2xl font-extrabold">
                    {t("Save posts for later")}
                  </p>
                  <p className="text-sm text-[var(--z-text-muted)] mt-1.5 max-w-xs mx-auto">
                    {t("Tap the bookmark icon on any post to save clues, threads, or photos right here.")}
                  </p>
                </div>
              ) : (
                bookmarkPosts.map((p) => (
                  <PostCard
                    key={p.id}
                    post={p}
                    currentUser={currentUser}
                    handlers={handlers}
                  />
                ))
              )}
            </div>
          )}

          {/* ZED */}
          {activeTab === "zed" && <ZedView trends={trends} currentUser={currentUser} />}

          {/* PRIME */}
          {activeTab === "prime" && (
            <PrimeView
              currentUser={currentUser}
              onRequireAuth={requireAuth}
              onToggle={async () => {
                const res = await zfetch("/api/users/me/prime", { method: "POST" });
                if (!res.ok) return;
                const data = await res.json();
                if (data.user) {
                  setCurrentUser(data.user);
                  showToast(
                    data.user.verifiedType === "teal"
                      ? t("Welcome to Prime. Your checkmark is live.")
                      : t("Subscription cancelled")
                  );
                  void fetchFeed(homeMode);
                }
              }}
            />
          )}

          {/* PROFILE */}
          {activeTab === "profile" && (
            <ProfileView
              profile={profileUser}
              posts={profilePosts}
              tab={profileTab}
              loading={profileLoading}
              currentUser={currentUser}
              handlers={handlers}
              onChangeTab={(nextTab) => {
                setProfileTab(nextTab);
                void fetchProfile(profileHandle, nextTab);
              }}
              onBack={goBack}
              onEditProfile={() => setEditProfileOpen(true)}
              onOpenConnections={(h, init) =>
                void handleOpenConnections(h, init)
              }
            />
          )}

          {/* SINGLE POST THREAD */}
          {activeTab === "post" && (
            <ThreadView
              post={threadPost}
              ancestors={threadAncestors}
              replies={threadReplies}
              loading={threadLoading}
              currentUser={currentUser}
              handlers={handlers}
              onBack={goBack}
              onReplyCreated={handlePostCreated}
              onRequireAuth={requireAuth}
              onToast={showToast}
            />
          )}
        </main>

        {/* RIGHT DISCOVERY RAIL */}
        {!isMessagesLayout && (
          <aside className="hidden lg:block w-[320px] xl:w-[350px] shrink-0 self-start pl-6 xl:pl-7 pr-3">
            <div
              className={`sticky ${
                showBrowserBar
                  ? "top-9 max-h-[calc(100dvh-36px)]"
                  : "top-0 max-h-[100dvh]"
              } pt-1.5 pb-8 space-y-4 overflow-y-auto`}
            >
              {/* Search Box (hide on Explore since Explore has top search) */}
              {activeTab !== "explore" && (
                <div className="relative" ref={railDropdownRef}>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (railSearch.trim()) openTagOrSearch(railSearch.trim());
                    }}
                  >
                    <Search className="w-4 h-4 text-[var(--z-text-muted)] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={railSearchRef}
                      type="text"
                      value={railSearch}
                      onFocus={() => setRailFocused(true)}
                      onChange={(e) => {
                        const v = e.target.value;
                        setRailSearch(v);
                        if (!v.trim()) setRailResults(null);
                      }}
                      placeholder={t("Search Zeta")}
                      className="w-full h-[42px] pl-11 pr-9 rounded-full bg-[var(--z-surface)] border border-transparent focus:border-[var(--z-accent)] focus:bg-[var(--z-bg)] text-[14px] text-[var(--z-text)] placeholder:text-[var(--z-text-muted)] outline-none transition"
                    />
                    {railSearch && (
                      <button
                        type="button"
                        onClick={() => {
                          setRailSearch("");
                          setRailResults(null);
                        }}
                        className="w-5 h-5 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="w-3 h-3 stroke-[2.8]" />
                      </button>
                    )}
                  </form>

                  {/* Live quick search dropdown */}
                  {railFocused && railSearch.trim() && (
                    <div
                      className="absolute top-[46px] inset-x-0 rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] overflow-hidden z-30 animate-zeta-in max-h-[360px] overflow-y-auto"
                      style={{ boxShadow: "var(--z-shadow)" }}
                    >
                      <button
                        type="button"
                        onClick={() => openTagOrSearch(railSearch.trim())}
                        className="w-full px-4 py-3 text-left text-[14px] hover:bg-[var(--z-hover)] border-b border-[var(--z-border)] flex items-center gap-2.5 cursor-pointer"
                      >
                        <Search className="w-4 h-4 text-[var(--z-accent)] shrink-0" />
                        <span className="truncate">
                          Search for{" "}
                          <strong className="text-[var(--z-text)]">
                            &ldquo;{railSearch.trim()}&rdquo;
                          </strong>
                        </span>
                      </button>
                      {railResults?.users.slice(0, 4).map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          onClick={() => openProfile(u.handle)}
                          className="w-full px-4 py-2.5 text-left flex items-center gap-2.5 hover:bg-[var(--z-hover)] cursor-pointer"
                        >
                          <UserAvatar
                            handle={u.handle}
                            displayName={u.displayName}
                            avatarUrl={u.avatarUrl}
                            accent={u.avatarAccent}
                            size="sm"
                            square={u.verifiedType === "gold"}
                          />
                          <div className="min-w-0">
                            <div className="text-[14px] font-bold flex items-center gap-1 truncate">
                              {u.displayName}
                              <VerifiedBadge type={u.verifiedType} />
                            </div>
                            <div className="text-[12px] text-[var(--z-text-muted)] truncate">
                              @{u.handle}
                            </div>
                          </div>
                        </button>
                      ))}
                      {railResults &&
                        railResults.users.length === 0 &&
                        railResults.posts.length === 0 && (
                          <div className="px-4 py-4 text-xs text-[var(--z-text-muted)] text-center">
                            {t("Press Enter to search Galrton")}
                          </div>
                        )}
                    </div>
                  )}
                </div>
              )}

              {/* What's happening / Trends Card */}
              {activeTab !== "explore" && (
                <section className="rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] overflow-hidden">
                  <h2 className="px-4 pt-3 pb-2 text-[19px] font-extrabold tracking-tight">
                    {t("What's happening")}
                  </h2>
                  <div>
                    {trends.slice(0, 5).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openTagOrSearch(t.tag)}
                        className="w-full px-4 py-2.5 text-left hover:bg-[var(--z-hover)] transition block cursor-pointer"
                      >
                        <div className="text-[12px] text-[var(--z-text-muted)]">
                          {tc(t.category)}
                        </div>
                        <div className="text-[15px] font-bold text-[var(--z-text)] leading-5 mt-0.5">
                          {t.tag}
                        </div>
                        <div className="text-[12px] text-[var(--z-text-muted)] mt-0.5 tabular-nums">
                          {translate(locale, "{count} posts", {
                            count: formatCompactNumber(t.postCount),
                          })}
                        </div>
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTab("explore")}
                    className="w-full px-4 py-3 text-left text-[14px] text-[var(--z-accent)] hover:bg-[var(--z-hover)] transition cursor-pointer"
                  >
                    {t("Show more")}
                  </button>
                </section>
              )}

              <LiveRoomsCard onOpen={setLiveRoom} />

              {/* Who to follow Card */}
              <section className="rounded-2xl border border-[var(--z-border)] bg-[var(--z-surface)] overflow-hidden">
                <h2 className="px-4 pt-3 pb-2 text-[19px] font-extrabold tracking-tight">
                  {t("Who to follow")}
                </h2>
                <div>
                  {suggestions.slice(0, 3).map((u) => (
                    <div
                      key={u.id}
                      onClick={() => openProfile(u.handle)}
                      className="px-4 py-2.5 hover:bg-[var(--z-hover)] transition flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar
                          handle={u.handle}
                          displayName={u.displayName}
                          avatarUrl={u.avatarUrl}
                          accent={u.avatarAccent}
                          size="md"
                          square={u.verifiedType === "gold"}
                        />
                        <div className="min-w-0">
                          <div className="text-[14px] font-bold leading-4 flex items-center gap-1 truncate hover:underline">
                            <span className="truncate">{u.displayName}</span>
                            <VerifiedBadge type={u.verifiedType} />
                          </div>
                          <div className="text-[13px] text-[var(--z-text-muted)] truncate mt-0.5">
                            @{u.handle}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void handleFollowToggle(u.handle);
                        }}
                        className={`shrink-0 px-3.5 py-1.5 rounded-full text-[13px] font-bold transition cursor-pointer ${
                          u.isFollowing
                            ? "border border-[var(--z-border)] text-[var(--z-text)] hover:border-[var(--z-danger)] hover:text-[var(--z-danger)]"
                            : "bg-[var(--z-inverse-bg)] text-[var(--z-inverse-text)] hover:opacity-90"
                        }`}
                      >
                        {u.isFollowing ? t("Following") : t("Follow")}
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => navigateTab("explore")}
                  className="w-full px-4 py-3 text-left text-[14px] text-[var(--z-accent)] hover:bg-[var(--z-hover)] transition cursor-pointer"
                >
                  {t("Show more")}
                </button>
              </section>

              {/* Fictional Node Footer */}
              <footer className="px-3 text-[12px] text-[var(--z-text-muted)] leading-5 flex flex-wrap gap-x-3 gap-y-0.5">
                <button
                  type="button"
                  onClick={() => setDirectorOpen(true)}
                  className="hover:underline cursor-pointer"
                >
                  {t("Display")}
                </button>
                <button
                  type="button"
                  onClick={() => setDirectorOpen(true)}
                  className="hover:underline cursor-pointer"
                >
                  {t("Settings")}
                </button>
                <span>{t("Terms of Service")}</span>
                <span>{t("Privacy")}</span>
                <span className="font-mono text-[11px]">
                  {t("© 2026 Zeta Corp.")}
                </span>
              </footer>
            </div>
          </aside>
        )}
      </div>

      {/* MOBILE FLOATING COMPOSE FAB */}
      {activeTab !== "messages" && (
        <button
          type="button"
          onClick={() => {
            if (!currentUser) requireAuth();
            else setComposeModal({ open: true, replyTo: null, quotePost: null });
          }}
          aria-label={t("New post")}
          className="sm:hidden fixed right-4 bottom-20 z-30 w-14 h-14 rounded-full bg-[var(--z-accent)] text-[var(--z-accent-text)] shadow-lg flex items-center justify-center cursor-pointer"
        >
          <Feather className="w-6 h-6 stroke-[2.3]" />
        </button>
      )}

      {/* MOBILE BOTTOM NAV BAR */}
      <nav
        aria-label={t("Mobile navigation")}
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-[var(--z-bg)] border-t border-[var(--z-border)] flex items-center justify-around"
      >
        {(
          [
            { id: "home", icon: Home },
            { id: "explore", icon: Search },
            { id: "notifications", icon: Bell, badge: unread.notifications },
            { id: "messages", icon: Mail, badge: unread.messages },
            { id: "bookmarks", icon: Bookmark },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTab(item.id)}
              className="relative p-2.5 text-[var(--z-text)] cursor-pointer"
              aria-label={item.id}
            >
              <Icon className="w-6 h-6" strokeWidth={active ? 2.6 : 1.8} />
              {"badge" in item && item.badge > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--z-accent)]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* GUEST STICKY SIGN-IN BANNER (shown only when explicitly logged out) */}
      {!currentUser && (
        <div className="fixed bottom-14 sm:bottom-0 inset-x-0 z-30 bg-[var(--z-accent)] text-[var(--z-accent-text)] px-4 py-3 shadow-lg">
          <div className="max-w-[960px] mx-auto flex items-center justify-between gap-4">
            <div className="hidden sm:block">
              <p className="font-extrabold text-[17px] leading-tight">
                Don&apos;t miss what&apos;s happening in Galrton
              </p>
              <p className="text-[13px] opacity-85">
                {t("People on Zeta are the first to know.")}
              </p>
            </div>
            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: "login" })}
                className="flex-1 sm:flex-initial px-5 py-1.5 rounded-full border border-black/25 font-bold text-sm hover:bg-black/10 transition cursor-pointer"
              >
                {t("Log in")}
              </button>
              <button
                type="button"
                onClick={() => setAuthModal({ open: true, mode: "register" })}
                className="flex-1 sm:flex-initial px-5 py-1.5 rounded-full bg-black text-white font-bold text-sm hover:bg-zinc-900 transition cursor-pointer"
              >
                {t("Sign up")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* COMPOSE / REPLY / QUOTE MODAL */}
      {composeModal.open && (
        <div
          onClick={() =>
            setComposeModal({ open: false, replyTo: null, quotePost: null })
          }
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-start justify-center p-4 pt-12 sm:pt-16 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[600px] rounded-2xl bg-[var(--z-bg)] border border-[var(--z-border)] overflow-hidden animate-zeta-in"
            style={{ boxShadow: "var(--z-shadow)" }}
          >
            <div className="px-3 h-12 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setComposeModal({
                    open: false,
                    replyTo: null,
                    quotePost: null,
                  })
                }
                aria-label={t("Close composer")}
                className="w-9 h-9 rounded-full hover:bg-[var(--z-hover-strong)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <span className="text-xs font-mono text-[var(--z-text-muted)] pr-2">
                {composeModal.replyTo
                  ? t("Reply")
                  : composeModal.quotePost
                    ? t("Quote post")
                    : t("Ctrl+Enter to send")}
              </span>
            </div>

            {/* Reply target context */}
            {composeModal.replyTo && (
              <div className="px-4 pb-2 flex gap-3">
                <div className="flex flex-col items-center w-10 shrink-0">
                  <UserAvatar
                    handle={composeModal.replyTo.author.handle}
                    displayName={composeModal.replyTo.author.displayName}
                    avatarUrl={composeModal.replyTo.author.avatarUrl}
                    accent={composeModal.replyTo.author.avatarAccent}
                    size="md"
                    square={composeModal.replyTo.author.verifiedType === "gold"}
                  />
                  <div className="w-0.5 flex-1 min-h-[20px] bg-[var(--z-border)] mt-1" />
                </div>
                <div className="flex-1 min-w-0 pb-2">
                  <div className="flex items-center gap-1 text-[14px]">
                    <span className="font-bold truncate">
                      {composeModal.replyTo.author.displayName}
                    </span>
                    <VerifiedBadge
                      type={composeModal.replyTo.author.verifiedType}
                    />
                    <span className="text-[var(--z-text-muted)] truncate">
                      @{composeModal.replyTo.author.handle}
                    </span>
                  </div>
                  <p className="mt-1 text-[14px] text-[var(--z-text)] whitespace-pre-wrap line-clamp-5">
                    {tc(composeModal.replyTo.content)}
                  </p>
                </div>
              </div>
            )}

            <PostComposer
              currentUser={currentUser}
              parentPostId={composeModal.replyTo?.id ?? null}
              replyingToHandle={composeModal.replyTo?.author.handle ?? null}
              quotedPost={composeModal.quotePost}
              placeholder={
                composeModal.replyTo
                  ? t("Post your reply")
                  : composeModal.quotePost
                    ? t("Add a comment...")
                    : t("What's happening in Galrton?")
              }
              submitLabel={composeModal.replyTo ? t("Reply") : t("Post")}
              autoFocus
              onCreated={(created) => {
                handlePostCreated(created);
                setComposeModal({ open: false, replyTo: null, quotePost: null });
              }}
              onRequireAuth={requireAuth}
              onToast={showToast}
            />
          </div>
        </div>
      )}

      {/* AUTH MODAL */}
      {authModal.open && (
        <AuthModal
          initialMode={authModal.mode}
          onClose={() => setAuthModal((p) => ({ ...p, open: false }))}
          onSuccess={(user) => {
            setCurrentUser(user);
            void refreshSession();
            void fetchFeed(homeMode);
            void refreshTrendsAndSuggestions();
            showToast(`Welcome, ${user.displayName} (@${user.handle})`);
          }}
        />
      )}

      {/* EDIT PROFILE MODAL */}
      {editProfileOpen && currentUser && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setEditProfileOpen(false)}
          onSaved={(updated) => {
            setCurrentUser(updated);
            if (profileUser?.id === updated.id) setProfileUser(updated);
            const syncAuthor = (list: PostView[]) =>
              list.map((p) =>
                p.authorId === updated.id
                  ? {
                      ...p,
                      author: {
                        ...p.author,
                        displayName: updated.displayName,
                        bio: updated.bio,
                        avatarUrl: updated.avatarUrl,
                        avatarAccent: updated.avatarAccent,
                      },
                    }
                  : p
              );
            setFeedPosts(syncAuthor);
            setProfilePosts(syncAuthor);
            setBookmarkPosts(syncAuthor);
            setExplorePosts(syncAuthor);
            showToast("Profile updated");
          }}
        />
      )}

      {/* CONNECTIONS MODAL */}
      {connectionsModal.open && (
        <ConnectionsModal
          handle={connectionsModal.handle}
          initialTab={connectionsModal.initialTab}
          followers={connectionsModal.followers}
          following={connectionsModal.following}
          loading={connectionsModal.loading}
          currentUser={currentUser}
          onClose={() => setConnectionsModal((p) => ({ ...p, open: false }))}
          onSelectUser={openProfile}
          onFollowToggle={(h) => void handleFollowToggle(h)}
        />
      )}

      {/* DISPLAY SETTINGS */}
      {directorOpen && (
        <SettingsModal
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onClose={() => setDirectorOpen(false)}
        />
      )}

      {/* LIVE ROOM */}
      {liveRoom && <LiveRoomModal room={liveRoom} onClose={() => setLiveRoom(null)} />}

      {/* MEDIA LIGHTBOX */}
      {lightbox && (
        <LightboxModal
          url={lightbox.url}
          alt={lightbox.alt}
          onClose={() => setLightbox(null)}
        />
      )}

      {/* TOAST */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 sm:bottom-6 left-1/2 -translate-x-1/2 z-[70] px-5 py-2.5 rounded-lg bg-[var(--z-accent)] text-[var(--z-accent-text)] font-bold text-[14px] shadow-xl animate-zeta-in whitespace-nowrap max-w-[92vw] truncate"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
