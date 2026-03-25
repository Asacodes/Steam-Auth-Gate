import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const chatSessionsTable = pgTable("chat_sessions", {
  id: uuid("id").defaultRandom().primaryKey(),
  adminToken: uuid("admin_token").defaultRandom().notNull(),
  name: text("name").notNull(),
  email: text("email"),
  steamId: text("steam_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const chatMessagesTable = pgTable("chat_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  sessionId: uuid("session_id").notNull().references(() => chatSessionsTable.id, { onDelete: "cascade" }),
  sender: text("sender").notNull(), // 'user' | 'support'
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type ChatSession = typeof chatSessionsTable.$inferSelect;
export type ChatMessage = typeof chatMessagesTable.$inferSelect;
