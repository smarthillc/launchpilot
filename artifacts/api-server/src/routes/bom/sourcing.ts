import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, supplierSourcingTable } from "@workspace/db";
import {
  GetSourcingParams,
  CreateSourcingParams,
  CreateSourcingBody,
  UpdateSourcingParams,
  UpdateSourcingBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bom/:id/sourcing", async (req, res): Promise<void> => {
  const params = GetSourcingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.select().from(supplierSourcingTable).where(eq(supplierSourcingTable.bomItemId, params.data.id));
  if (!item) {
    res.status(404).json({ error: "Sourcing record not found" });
    return;
  }
  res.json(item);
});

router.post("/bom/:id/sourcing", async (req, res): Promise<void> => {
  const params = CreateSourcingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateSourcingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(supplierSourcingTable).values({ ...parsed.data, bomItemId: params.data.id }).returning();
  res.status(201).json(item);
});

router.put("/sourcing/:id", async (req, res): Promise<void> => {
  const params = UpdateSourcingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateSourcingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(supplierSourcingTable).set(parsed.data).where(eq(supplierSourcingTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Sourcing record not found" });
    return;
  }
  res.json(item);
});

router.delete("/sourcing/:id", async (req, res): Promise<void> => {
  const params = GetSourcingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(supplierSourcingTable).where(eq(supplierSourcingTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Sourcing record not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
