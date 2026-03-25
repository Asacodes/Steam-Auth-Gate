import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const blockedAccountsTable = pgTable("blocked_accounts", {
  id: serial("id").primaryKey(),
  steamId: text("steam_id").notNull().unique(),
  reason: text("reason").notNull().default("manual block"),
  blockedAt: timestamp("blocked_at").notNull().defaultNow(),
});

export type BlockedAccount = typeof blockedAccountsTable.$inferSelect;
