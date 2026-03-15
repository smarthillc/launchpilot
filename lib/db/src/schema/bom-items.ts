import { pgTable, serial, text, integer, timestamp, type AnyPgColumn } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";

export const bomItemsTable = pgTable("bom_items", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull().references(() => programsTable.id),
  partNumber: text("part_number").notNull(),
  partName: text("part_name").notNull(),
  parentPartId: integer("parent_part_id").references((): AnyPgColumn => bomItemsTable.id),
  makeOrBuy: text("make_or_buy").notNull(),
  commodityGroup: text("commodity_group"),
  revisionLevel: text("revision_level"),
  status: text("status").notNull().default("Active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertBomItemSchema = createInsertSchema(bomItemsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBomItem = z.infer<typeof insertBomItemSchema>;
export type BomItem = typeof bomItemsTable.$inferSelect;
