import { pgTable, serial, text, integer, numeric, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { programsTable } from "./programs";

export const processFlowsTable = pgTable("process_flows", {
  id: serial("id").primaryKey(),
  programId: integer("program_id").notNull().references(() => programsTable.id),
  name: text("name").notNull(),
  version: integer("version").notNull().default(1),
  status: text("status").notNull().default("Draft"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const processNodesTable = pgTable("process_nodes", {
  id: serial("id").primaryKey(),
  processFlowId: integer("process_flow_id").notNull().references(() => processFlowsTable.id),
  nodeType: text("node_type").notNull(),
  stepNumber: integer("step_number").notNull(),
  operationName: text("operation_name").notNull(),
  operationDescription: text("operation_description"),
  positionX: numeric("position_x", { precision: 10, scale: 2 }).notNull().default("0"),
  positionY: numeric("position_y", { precision: 10, scale: 2 }).notNull().default("0"),
  bomItemIds: jsonb("bom_item_ids").$type<number[]>(),
  workstationId: text("workstation_id"),
  cycleTimeSeconds: integer("cycle_time_seconds"),
  specialCharacteristics: text("special_characteristics"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const processEdgesTable = pgTable("process_edges", {
  id: serial("id").primaryKey(),
  processFlowId: integer("process_flow_id").notNull().references(() => processFlowsTable.id),
  sourceNodeId: integer("source_node_id").notNull().references(() => processNodesTable.id),
  targetNodeId: integer("target_node_id").notNull().references(() => processNodesTable.id),
  edgeType: text("edge_type").notNull().default("STANDARD"),
  label: text("label"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertProcessFlowSchema = createInsertSchema(processFlowsTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProcessNodeSchema = createInsertSchema(processNodesTable).omit({ id: true, createdAt: true, updatedAt: true });
export const insertProcessEdgeSchema = createInsertSchema(processEdgesTable).omit({ id: true, createdAt: true });

export type InsertProcessFlow = z.infer<typeof insertProcessFlowSchema>;
export type InsertProcessNode = z.infer<typeof insertProcessNodeSchema>;
export type InsertProcessEdge = z.infer<typeof insertProcessEdgeSchema>;
export type ProcessFlow = typeof processFlowsTable.$inferSelect;
export type ProcessNode = typeof processNodesTable.$inferSelect;
export type ProcessEdge = typeof processEdgesTable.$inferSelect;
