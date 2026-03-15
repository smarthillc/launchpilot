import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, processFlowsTable, processNodesTable, processEdgesTable } from "@workspace/db";
import {
  ListProcessFlowsParams,
  CreateProcessFlowParams,
  GetProcessFlowParams,
  UpdateProcessFlowParams,
  CreateProcessNodeParams,
  CreateProcessNodeBody,
  UpdateProcessNodeParams,
  UpdateProcessNodeBody,
  DeleteProcessNodeParams,
  CreateProcessEdgeParams,
  CreateProcessEdgeBody,
  DeleteProcessEdgeParams,
  CreateProcessFlowBody,
  UpdateProcessFlowBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/programs/:id/process-flows", async (req, res): Promise<void> => {
  const params = ListProcessFlowsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const flows = await db.select().from(processFlowsTable).where(eq(processFlowsTable.programId, params.data.id));
  res.json(flows);
});

router.post("/programs/:id/process-flows", async (req, res): Promise<void> => {
  const params = CreateProcessFlowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateProcessFlowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [flow] = await db.insert(processFlowsTable).values({
    programId: params.data.id,
    name: parsed.data.name,
    version: parsed.data.version ?? 1,
    status: parsed.data.status ?? "Draft",
  }).returning();
  res.status(201).json(flow);
});

router.get("/process-flows/:id", async (req, res): Promise<void> => {
  const params = GetProcessFlowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [flow] = await db.select().from(processFlowsTable).where(eq(processFlowsTable.id, params.data.id));
  if (!flow) {
    res.status(404).json({ error: "Process flow not found" });
    return;
  }
  const nodes = await db.select().from(processNodesTable).where(eq(processNodesTable.processFlowId, flow.id)).orderBy(processNodesTable.stepNumber);
  const edges = await db.select().from(processEdgesTable).where(eq(processEdgesTable.processFlowId, flow.id));
  res.json({ ...flow, nodes, edges });
});

router.put("/process-flows/:id", async (req, res): Promise<void> => {
  const params = UpdateProcessFlowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProcessFlowBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const updateData: { name?: string; version?: number; status?: string } = {};
  if (parsed.data.name !== undefined) updateData.name = parsed.data.name;
  if (parsed.data.version !== undefined) updateData.version = parsed.data.version;
  if (parsed.data.status !== undefined) updateData.status = parsed.data.status;
  if (Object.keys(updateData).length === 0) {
    res.status(400).json({ error: "No valid fields to update" });
    return;
  }
  const [flow] = await db.update(processFlowsTable).set(updateData).where(eq(processFlowsTable.id, params.data.id)).returning();
  if (!flow) {
    res.status(404).json({ error: "Process flow not found" });
    return;
  }
  res.json(flow);
});

router.delete("/process-flows/:id", async (req, res): Promise<void> => {
  const params = GetProcessFlowParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(processEdgesTable).where(eq(processEdgesTable.processFlowId, params.data.id));
  await db.delete(processNodesTable).where(eq(processNodesTable.processFlowId, params.data.id));
  const [flow] = await db.delete(processFlowsTable).where(eq(processFlowsTable.id, params.data.id)).returning();
  if (!flow) {
    res.status(404).json({ error: "Process flow not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/process-flows/:id/nodes", async (req, res): Promise<void> => {
  const params = CreateProcessNodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateProcessNodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [node] = await db.insert(processNodesTable).values({
    ...parsed.data,
    processFlowId: params.data.id,
    positionX: String(parsed.data.positionX),
    positionY: String(parsed.data.positionY),
  }).returning();
  res.status(201).json(node);
});

router.put("/process-flows/:flowId/nodes/:nodeId", async (req, res): Promise<void> => {
  const params = UpdateProcessNodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProcessNodeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const d = parsed.data;
  const updateData: Partial<{
    nodeType: string;
    stepNumber: number;
    operationName: string;
    operationDescription: string;
    positionX: string;
    positionY: string;
    bomItemIds: number[];
    workstationId: string;
    cycleTimeSeconds: number;
    specialCharacteristics: string;
  }> = {};
  if (d.nodeType !== undefined) updateData.nodeType = d.nodeType;
  if (d.stepNumber !== undefined) updateData.stepNumber = d.stepNumber;
  if (d.operationName !== undefined) updateData.operationName = d.operationName;
  if (d.operationDescription !== undefined) updateData.operationDescription = d.operationDescription;
  if (d.positionX !== undefined) updateData.positionX = String(d.positionX);
  if (d.positionY !== undefined) updateData.positionY = String(d.positionY);
  if (d.bomItemIds !== undefined) updateData.bomItemIds = d.bomItemIds;
  if (d.workstationId !== undefined) updateData.workstationId = d.workstationId;
  if (d.cycleTimeSeconds !== undefined) updateData.cycleTimeSeconds = d.cycleTimeSeconds;
  if (d.specialCharacteristics !== undefined) updateData.specialCharacteristics = d.specialCharacteristics;
  const [node] = await db.update(processNodesTable).set(updateData).where(and(eq(processNodesTable.id, params.data.nodeId), eq(processNodesTable.processFlowId, params.data.flowId))).returning();
  if (!node) {
    res.status(404).json({ error: "Process node not found" });
    return;
  }
  res.json(node);
});

router.delete("/process-flows/:flowId/nodes/:nodeId", async (req, res): Promise<void> => {
  const params = DeleteProcessNodeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  await db.delete(processEdgesTable).where(and(eq(processEdgesTable.sourceNodeId, params.data.nodeId), eq(processEdgesTable.processFlowId, params.data.flowId)));
  await db.delete(processEdgesTable).where(and(eq(processEdgesTable.targetNodeId, params.data.nodeId), eq(processEdgesTable.processFlowId, params.data.flowId)));
  const [node] = await db.delete(processNodesTable).where(and(eq(processNodesTable.id, params.data.nodeId), eq(processNodesTable.processFlowId, params.data.flowId))).returning();
  if (!node) {
    res.status(404).json({ error: "Process node not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/process-flows/:id/edges", async (req, res): Promise<void> => {
  const params = CreateProcessEdgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateProcessEdgeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [edge] = await db.insert(processEdgesTable).values({
    ...parsed.data,
    processFlowId: params.data.id,
  }).returning();
  res.status(201).json(edge);
});

router.delete("/process-flows/:flowId/edges/:edgeId", async (req, res): Promise<void> => {
  const params = DeleteProcessEdgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [edge] = await db.delete(processEdgesTable).where(and(eq(processEdgesTable.id, params.data.edgeId), eq(processEdgesTable.processFlowId, params.data.flowId))).returning();
  if (!edge) {
    res.status(404).json({ error: "Process edge not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
