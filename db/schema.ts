import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const replies = sqliteTable("replies", {
  id: text().primaryKey(),
  name: text().notNull(),
  attendance: text({ enum: ["yes", "no"] }).notNull(),
  children: integer().notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const visits = sqliteTable("visits", {
  id: text().primaryKey(),
});

export const callbackRequests = sqliteTable("callback_requests", {
  id: text().primaryKey(),
  name: text().notNull(),
  phone: text().notNull(),
  createdAt: text("created_at").notNull(),
  maxAttemptedAt: text("max_attempted_at"),
  maxSentAt: text("max_sent_at"),
});
