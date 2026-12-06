export type VerifiedType = "none" | "teal" | "gold";

export interface PublicUser {
  id: number;
  handle: string;
  displayName: string;
  bio: string;
  location: string;
  website: string;
  avatarUrl: string | null;
  avatarAccent: string;
  bannerUrl: string | null;
  verifiedType: VerifiedType;
  isDemoNpc: boolean;
  pinnedPostId: number | null;
  createdAt: string;
  followersCount: number;
  followingCount: number;
  postsCount: number;
  isFollowing: boolean;
  followsYou: boolean;
}

export interface PollOptionView {
  id: string;
  label: string;
  votes: number;
  percentage: number;
}

export interface PollView {
  options: PollOptionView[];
  totalVotes: number;
  votedOptionId: string | null;
  endsAt: string | null;
  isEnded: boolean;
}

export interface QuotedPostView {
  id: number;
  content: string;
  mediaUrl: string | null;
  mediaAlt: string | null;
  createdAt: string;
  author: {
    id: number;
    handle: string;
    displayName: string;
    avatarUrl: string | null;
    avatarAccent: string;
    verifiedType: VerifiedType;
  };
}

export interface PostView {
  id: number;
  authorId: number;
  content: string;
  mediaUrl: string | null;
  mediaAlt: string | null;
  parentPostId: number | null;
  parentAuthorHandle: string | null;
  quotePostId: number | null;
  quotedPost: QuotedPostView | null;
  contextNote: string | null;
  poll: PollView | null;
  isPromoted: boolean;
  isPinned: boolean;
  createdAt: string;
  author: {
    id: number;
    handle: string;
    displayName: string;
    bio: string;
    avatarUrl: string | null;
    avatarAccent: string;
    verifiedType: VerifiedType;
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
  };
  repostedBy: {
    handle: string;
    displayName: string;
  } | null;
  counts: {
    replies: number;
    reposts: number;
    likes: number;
    bookmarks: number;
    views: number;
  };
  viewer: {
    liked: boolean;
    reposted: boolean;
    bookmarked: boolean;
  };
}

export interface TrendView {
  id: number;
  tag: string;
  category: string;
  description: string;
  postCount: number;
}

export interface NotificationView {
  id: number;
  type: "like" | "repost" | "reply" | "follow" | "mention" | "quote";
  isRead: boolean;
  createdAt: string;
  actor: {
    id: number;
    handle: string;
    displayName: string;
    avatarUrl: string | null;
    avatarAccent: string;
    verifiedType: VerifiedType;
    isFollowing: boolean;
  };
  post: {
    id: number;
    content: string;
    mediaUrl: string | null;
  } | null;
}

export interface ConversationSummary {
  partner: {
    id: number;
    handle: string;
    displayName: string;
    avatarUrl: string | null;
    avatarAccent: string;
    verifiedType: VerifiedType;
    bio: string;
  };
  lastMessage: {
    id: number;
    content: string;
    senderId: number;
    createdAt: string;
  };
  unreadCount: number;
}

export interface DirectMessageView {
  id: number;
  senderId: number;
  recipientId: number;
  content: string;
  isRead: boolean;
  createdAt: string;
}

export type ThemeMode = "oled" | "dim" | "light";
export type ActiveTab =
  | "home"
  | "explore"
  | "notifications"
  | "messages"
  | "bookmarks"
  | "zed"
  | "prime"
  | "events"
  | "profile"
  | "post";
