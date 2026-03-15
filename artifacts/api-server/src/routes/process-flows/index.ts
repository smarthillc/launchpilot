import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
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
  const body = req.body || {};
  const [flow] = await db.insert(processFlowsTable).values({
    programId: params.data.id,
    name: body.name || "New Process Flow",
    version: body.version || 1,
    status: body.status || "Draft",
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
  const body = req.body || {};
  const [flow] = await db.update(processFlowsTable).set(body).where(eq(processFlowsTable.id, params.data.id)).returning();
  if (!flow) {
    res.status(404).json({ error: "Process flow not found" });
    return;
  }
  res.json(flow);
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
  const updateData: any = { ...parsed.data };
  if (updateData.positionX !== undefined) updateData.positionX = String(updateData.positionX);
  if (updateData.positionY !== undefined) updateData.positionY = String(updateData.positionY);
  const [node] = await db.update(processNodesTable).set(updateData).where(eq(processNodesTable.id, params.data.nodeId)).returning();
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
  await db.delete(processEdgesTable).where(eq(processEdgesTable.sourceNodeId, params.data.nodeId));
  await db.delete(processEdgesTable).where(eq(processEdgesTable.targetNodeId, params.data.nodeId));
  const [node] = await db.delete(processNodesTable).where(eq(processNodesTable.id, params.data.nodeId)).returning();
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
  const [edge] = await db.delete(processEdgesTable).where(eq(processEdgesTable.id, params.data.edgeId)).returning();
  if (!edge) {
    res.status(404).json({ error: "Process edge not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
