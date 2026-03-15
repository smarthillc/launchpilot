import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, ppapPackagesTable } from "@workspace/db";
import {
  GetPpapParams,
  UpdatePpapParams,
  UpdatePpapBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/bom/:id/ppap", async (req, res): Promise<void> => {
  const params = GetPpapParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [ppap] = await db.select().from(ppapPackagesTable).where(eq(ppapPackagesTable.bomItemId, params.data.id));
  if (!ppap) {
    res.status(404).json({ error: "PPAP package not found" });
    return;
  }
  res.json(ppap);
});

router.put("/ppap/:id", async (req, res): Promise<void> => {
  const params = UpdatePpapParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdatePpapBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [ppap] = await db.update(ppapPackagesTable).set(parsed.data).where(eq(ppapPackagesTable.id, params.data.id)).returning();
  if (!ppap) {
    res.status(404).json({ error: "PPAP package not found" });
    return;
  }
  res.json(ppap);
});

export default router;
