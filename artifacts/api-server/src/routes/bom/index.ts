import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, bomItemsTable } from "@workspace/db";
import {
  ListBomItemsParams,
  ListBomItemsQueryParams,
  CreateBomItemParams,
  CreateBomItemBody,
  UpdateBomItemParams,
  UpdateBomItemBody,
  DeleteBomItemParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/programs/:id/bom", async (req, res): Promise<void> => {
  const params = ListBomItemsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const query = ListBomItemsQueryParams.safeParse(req.query);
  const conditions = [eq(bomItemsTable.programId, params.data.id)];
  if (query.success && query.data.makeOrBuy) {
    conditions.push(eq(bomItemsTable.makeOrBuy, query.data.makeOrBuy));
  }
  const items = await db.select().from(bomItemsTable).where(and(...conditions)).orderBy(bomItemsTable.partNumber);
  res.json(items);
});

router.post("/programs/:id/bom", async (req, res): Promise<void> => {
  const params = CreateBomItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateBomItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.insert(bomItemsTable).values({ ...parsed.data, programId: params.data.id }).returning();
  res.status(201).json(item);
});

router.put("/bom/:id", async (req, res): Promise<void> => {
  const params = UpdateBomItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateBomItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [item] = await db.update(bomItemsTable).set(parsed.data).where(eq(bomItemsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "BOM item not found" });
    return;
  }
  res.json(item);
});

router.delete("/bom/:id", async (req, res): Promise<void> => {
  const params = DeleteBomItemParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [item] = await db.delete(bomItemsTable).where(eq(bomItemsTable.id, params.data.id)).returning();
  if (!item) {
    res.status(404).json({ error: "BOM item not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
