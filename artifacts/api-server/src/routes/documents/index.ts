import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, documentsTable } from "@workspace/db";
import { ListDocumentsParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/programs/:id/documents", async (req, res): Promise<void> => {
  const params = ListDocumentsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const docs = await db.select().from(documentsTable).where(eq(documentsTable.programId, params.data.id)).orderBy(documentsTable.createdAt);
  res.json(docs);
});

export default router;
