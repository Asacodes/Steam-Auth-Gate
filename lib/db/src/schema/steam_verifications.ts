import { pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const steamVerificationsTable = pgTable("steam_verifications", {
  id: serial("id").primaryKey(),
  steamId: text("steam_id").notNull().unique(),
  personaName: text("persona_name").notNull(),
  avatarFull: text("avatar_full").notNull(),
  profileUrl: text("profile_url").notNull(),
  verifiedAt: timestamp("verified_at").notNull().defaultNow(),
});

export const insertSteamVerificationSchema = createInsertSchema(steamVerificationsTable).omit({ id: true, verifiedAt: true });
export type InsertSteamVerification = z.infer<typeof insertSteamVerificationSchema>;
export type SteamVerification = typeof steamVerificationsTable.$inferSelect;
