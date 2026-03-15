import { pgTable, serial, text, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";

export const openIssuesTable = pgTable("open_issues", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull().references(() => programsTable.id),
  bomItemId: integer("bom_item_id"),
  processNodeId: integer("process_node_id"),
  title: text("title").notNull(),
  description: text("description"),
  severity: text("severity").notNull().default("Minor"),
  status: text("status").notNull().default("Open"),
  owner: text("owner"),
  dueDate: date("due_date"),
  containmentAction: text("containment_action"),
  rootCause: text("root_cause"),
  correctiveAction: text("corrective_action"),
  verificationNotes: text("verification_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertOpenIssueSchema = createInsertSchema(openIssuesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertOpenIssue = z.infer<typeof insertOpenIssueSchema>;
export type OpenIssue = typeof openIssuesTable.$inferSelect;
