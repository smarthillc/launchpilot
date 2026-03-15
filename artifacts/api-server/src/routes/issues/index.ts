import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, openIssuesTable } from "@workspace/db";
import {
  ListIssuesParams,
  CreateIssueParams,
  CreateIssueBody,
  UpdateIssueParams,
  UpdateIssueBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/programs/:id/issues", async (req, res): Promise<void> => {
  const params = ListIssuesParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const issues = await db.select().from(openIssuesTable).where(eq(openIssuesTable.programId, params.data.id)).orderBy(openIssuesTable.createdAt);
  res.json(issues);
});

router.post("/programs/:id/issues", async (req, res): Promise<void> => {
  const params = CreateIssueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateIssueBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [issue] = await db.insert(openIssuesTable).values({ ...parsed.data, programId: params.data.id }).returning();
  res.status(201).json(issue);
});

router.put("/issues/:id", async (req, res): Promise<void> => {
  const params = UpdateIssueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateIssueBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [issue] = await db.update(openIssuesTable).set(parsed.data).where(eq(openIssuesTable.id, params.data.id)).returning();
  if (!issue) {
    res.status(404).json({ error: "Issue not found" });
    return;
  }
  res.json(issue);
});

router.delete("/issues/:id", async (req, res): Promise<void> => {
  const params = UpdateIssueParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [issue] = await db.delete(openIssuesTable).where(eq(openIssuesTable.id, params.data.id)).returning();
  if (!issue) {
    res.status(404).json({ error: "Issue not found" });
    return;
  }
  res.sendStatus(204);
});

export default router;
