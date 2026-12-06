import {
  pgTable,
  serial,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  handle: varchar("handle", { length: 40 }).notNull().unique(),
  displayName: varchar("display_name", { length: 64 }).notNull(),
  email: varchar("email", { length: 120 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  bio: varchar("bio", { length: 280 }).notNull().default(""),
  location: varchar("location", { length: 80 }).notNull().default(""),
  website: varchar("website", { length: 120 }).notNull().default(""),
  avatarUrl: text("avatar_url"),
  avatarAccent: varchar("avatar_accent", { length: 24 }).notNull().default("#00D1B2"),
  bannerUrl: text("banner_url"),
  verifiedType: varchar("verified_type", { length: 16 }).notNull().default("none"), // none | teal | gold
  isDemoNpc: boolean("is_demo_npc").notNull().default(false),
  pinnedPostId: integer("pinned_post_id"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    authorId: integer("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    mediaUrl: text("media_url"),
    mediaAlt: varchar("media_alt", { length: 200 }),
    contextNote: text("context_note"),
    parentPostId: integer("parent_post_id"),
    quotePostId: integer("quote_post_id"),
    pollOptions: text("poll_options"), // JSON string of [{ id, label }]
    pollEndsAt: timestamp("poll_ends_at"),
    baseViews: integer("base_views").notNull().default(1),
    isPromoted: boolean("is_promoted").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("posts_author_idx").on(table.authorId),
    index("posts_parent_idx").on(table.parentPostId),
    index("posts_created_idx").on(table.createdAt),
  ]
);

export const pollVotes = pgTable(
  "poll_votes",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    optionId: varchar("option_id", { length: 32 }).notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.postId] })]
);

export const likes = pgTable(
  "likes",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.postId] })]
);

export const reposts = pgTable(
  "reposts",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.postId] })]
);

export const bookmarks = pgTable(
  "bookmarks",
  {
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    postId: integer("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.postId] })]
);

export const follows = pgTable(
  "follows",
  {
    followerId: integer("follower_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    followingId: integer("following_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.followerId, table.followingId] })]
);

export const notifications = pgTable(
  "notifications",
  {
    id: serial("id").primaryKey(),
    recipientId: integer("recipient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    actorId: integer("actor_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: varchar("type", { length: 24 }).notNull(), // like | repost | reply | follow | mention | quote
    postId: integer("post_id").references(() => posts.id, { onDelete: "cascade" }),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [index("notifications_recipient_idx").on(table.recipientId)]
);

export const messages = pgTable(
  "messages",
  {
    id: serial("id").primaryKey(),
    senderId: integer("sender_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    recipientId: integer("recipient_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    isRead: boolean("is_read").notNull().default(false),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("messages_sender_idx").on(table.senderId),
    index("messages_recipient_idx").on(table.recipientId),
  ]
);

export const trends = pgTable("trends", {
  id: serial("id").primaryKey(),
  tag: varchar("tag", { length: 64 }).notNull().unique(),
  category: varchar("category", { length: 48 }).notNull(),
  baseVolume: integer("base_volume").notNull().default(1200),
  description: varchar("description", { length: 160 }).notNull().default(""),
  sortOrder: integer("sort_order").notNull().default(0),
});
