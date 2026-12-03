import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const replies = sqliteTable("replies", {
  id: text().primaryKey(),
  name: text().notNull(),
  attendance: text({ enum: ["yes", "no"] }).notNull(),
  children: integer().notNull(),
  updatedAt: text("updated_at").notNull(),
});
