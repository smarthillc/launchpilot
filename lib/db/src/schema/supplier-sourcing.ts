import { pgTable, serial, text, integer, date, numeric, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bomItemsTable } from "./bom-items";
import { suppliersTable } from "./suppliers";

export const supplierSourcingTable = pgTable("supplier_sourcing", {
  id: serial("id").primaryKey(),
  bomItemId: integer("bom_item_id").notNull().references(() => bomItemsTable.id),
  rfqSentDate: date("rfq_sent_date"),
  rfqSentTo: jsonb("rfq_sent_to").$type<string[]>(),
  dataPacketSentDate: date("data_packet_sent_date"),
  dataPacketContents: text("data_packet_contents"),
  quotesReceived: jsonb("quotes_received").$type<Record<string, unknown>[]>(),
  quoteDueDate: date("quote_due_date"),
  quoteComparisonNotes: text("quote_comparison_notes"),
  awardedSupplierId: integer("awarded_supplier_id").references(() => suppliersTable.id),
  awardDate: date("award_date"),
  awardRationale: text("award_rationale"),
  poNumber: text("po_number"),
  poValue: numeric("po_value", { precision: 12, scale: 2 }),
  toolKickOffDate: date("tool_kick_off_date"),
  firstSamplesDue: date("first_samples_due"),
  firstSamplesReceived: date("first_samples_received"),
  ppapSubmissionDue: date("ppap_submission_due"),
  ppapSubmissionActual: date("ppap_submission_actual"),
  ppapStatus: text("ppap_status"),
  overallStatus: text("overall_status").notNull().default("RFQ Phase"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertSupplierSourcingSchema = createInsertSchema(supplierSourcingTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertSupplierSourcing = z.infer<typeof insertSupplierSourcingSchema>;
export type SupplierSourcing = typeof supplierSourcingTable.$inferSelect;
