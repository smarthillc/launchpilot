import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, toolingTable } from "@workspace/db";
import {
  ListToolingParams,
  CreateToolingParams,
  CreateToolingBody,
  UpdateToolingParams,
  UpdateToolingBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bom/:id/tooling", async (req, res): Promise<void> => {
  const params = ListToolingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const items = await db.select().from(toolingTable).where(eq(toolingTable.bomItemId, params.data.id));
  res.json(items);
});

router.post("/bom/:id/tooling", async (req, res): Promise<void> => {
  const params = CreateToolingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateToolingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(toolingTable).values({ ...parsed.data, bomItemId: params.data.id }).returning();
  res.status(201).json(item);
});

router.put("/tooling/:id", async (req, res): Promise<void> => {
  const params = UpdateToolingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateToolingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(toolingTable).set(parsed.data).where(eq(toolingTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Tooling not found" });
    return;
  }
  res.json(item);
});

router.delete("/tooling/:id", async (req, res): Promise<void> => {
  const params = UpdateToolingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(toolingTable).where(eq(toolingTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "Tooling not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
