import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import programsRouter from "./programs";
import bomRouter from "./bom";
import toolingRouter from "./bom/tooling";
import sourcingRouter from "./bom/sourcing";
import suppliersRouter from "./suppliers";
import processFlowsRouter from "./process-flows";
import ppapRouter from "./ppap";
import issuesRouter from "./issues";
import milestonesRouter from "./milestones";
import documentsRouter from "./documents";
import chatRouter from "./chat";
import dashboardsRouter from "./dashboards";

const router: IRouter = Router();

router.use(healthRouter);
router.use(programsRouter);
router.use(bomRouter);
router.use(toolingRouter);
router.use(sourcingRouter);
router.use(suppliersRouter);
router.use(processFlowsRouter);
router.use(ppapRouter);
router.use(issuesRouter);
router.use(milestonesRouter);
router.use(documentsRouter);
router.use(chatRouter);
router.use(dashboardsRouter);

export default router;
