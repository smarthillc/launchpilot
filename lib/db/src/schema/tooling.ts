import { pgTable, serial, text, integer, date, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bomItemsTable } from "./bom-items";

export const toolingTable = pgTable("tooling", {
  id: serial("id").primaryKey(),
  bomItemId: integer("bom_item_id").notNull().references(() => bomItemsTable.id),
  toolType: text("tool_type").notNull(),
  toolDescription: text("tool_description"),
  toolBuilder: text("tool_builder"),
  toolLocation: text("tool_location"),
  cavitation: text("cavitation"),
  designReleasePlanned: date("design_release_planned"),
  designReleaseActual: date("design_release_actual"),
  steelCutPlanned: date("steel_cut_planned"),
  steelCutActual: date("steel_cut_actual"),
  t1Planned: date("t1_planned"),
  t1Actual: date("t1_actual"),
  t1Status: text("t1_status"),
  t1Notes: text("t1_notes"),
  t2Planned: date("t2_planned"),
  t2Actual: date("t2_actual"),
  t2Status: text("t2_status"),
  t2Notes: text("t2_notes"),
  t3TfPlanned: date("t3_tf_planned"),
  t3TfActual: date("t3_tf_actual"),
  t3TfStatus: text("t3_tf_status"),
  t3TfNotes: text("t3_tf_notes"),
  toolApprovalDate: date("tool_approval_date"),
  overallStatus: text("overall_status").notNull().default("On Track"),
  costQuoted: numeric("cost_quoted", { precision: 12, scale: 2 }),
  costActual: numeric("cost_actual", { precision: 12, scale: 2 }),
  poNumber: text("po_number"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertToolingSchema = createInsertSchema(toolingTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTooling = z.infer<typeof insertToolingSchema>;
export type Tooling = typeof toolingTable.$inferSelect;
