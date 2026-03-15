import { pgTable, serial, text, integer, date, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { bomItemsTable } from "./bom-items";

export const ppapPackagesTable = pgTable("ppap_packages", {
  id: serial("id").primaryKey(),
  bomItemId: integer("bom_item_id").notNull().references(() => bomItemsTable.id),
  submissionLevel: integer("submission_level").notNull().default(3),
  customerDueDate: date("customer_due_date"),
  designRecordsStatus: text("design_records_status").notNull().default("NOT_STARTED"),
  authEngChangeStatus: text("auth_eng_change_status").notNull().default("NOT_STARTED"),
  customerEngApprovalStatus: text("customer_eng_approval_status").notNull().default("NOT_STARTED"),
  dfmeaStatus: text("dfmea_status").notNull().default("NOT_STARTED"),
  processFlowStatus: text("process_flow_status").notNull().default("NOT_STARTED"),
  pfmeaStatus: text("pfmea_status").notNull().default("NOT_STARTED"),
  controlPlanStatus: text("control_plan_status").notNull().default("NOT_STARTED"),
  msaStatus: text("msa_status").notNull().default("NOT_STARTED"),
  dimensionalResultsStatus: text("dimensional_results_status").notNull().default("NOT_STARTED"),
  materialTestResultsStatus: text("material_test_results_status").notNull().default("NOT_STARTED"),
  initialProcessStudiesStatus: text("initial_process_studies_status").notNull().default("NOT_STARTED"),
  qualifiedLabStatus: text("qualified_lab_status").notNull().default("NOT_STARTED"),
  aarStatus: text("aar_status").notNull().default("NOT_STARTED"),
  samplePartsStatus: text("sample_parts_status").notNull().default("NOT_STARTED"),
  masterSampleStatus: text("master_sample_status").notNull().default("NOT_STARTED"),
  checkingAidsStatus: text("checking_aids_status").notNull().default("NOT_STARTED"),
  customerSpecificStatus: text("customer_specific_status").notNull().default("NOT_STARTED"),
  pswStatus: text("psw_status").notNull().default("NOT_STARTED"),
  overallStatus: text("overall_status").notNull().default("NOT_STARTED"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPpapPackageSchema = createInsertSchema(ppapPackagesTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPpapPackage = z.infer<typeof insertPpapPackageSchema>;
export type PpapPackage = typeof ppapPackagesTable.$inferSelect;
