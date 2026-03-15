import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, programsTable, bomItemsTable, toolingTable, supplierSourcingTable, suppliersTable, ppapPackagesTable, openIssuesTable, milestonesTable, processFlowsTable, processNodesTable } from "@workspace/db";
import { GetDashboardHealthParams, GetDashboardPpapMatrixParams, GetDashboardTimingParams, GetDashboardBomStatusParams } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/programs/:id/dashboard/health", async (req, res): Promise<void> => {
  const params = GetDashboardHealthParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }
  const programId = params.data.id;

  const [program] = await db.select().from(programsTable).where(eq(programsTable.id, programId));
  if (!program) { res.status(404).json({ error: "Program not found" }); return; }

  const bomItems = await db.select().from(bomItemsTable).where(eq(bomItemsTable.programId, programId));
  const issues = await db.select().from(openIssuesTable).where(eq(openIssuesTable.programId, programId));
  const milestones = await db.select().from(milestonesTable).where(eq(milestonesTable.programId, programId));
  const flows = await db.select().from(processFlowsTable).where(eq(processFlowsTable.programId, programId));

  const makeItems = bomItems.filter(b => b.makeOrBuy === "MAKE");
  const buyItems = bomItems.filter(b => b.makeOrBuy === "BUY");

  let toolingComplete = 0;
  for (const item of makeItems) {
    const tools = await db.select().from(toolingTable).where(eq(toolingTable.bomItemId, item.id));
    if (tools.every(t => t.overallStatus === "Complete")) toolingComplete++;
  }

  let ppapApproved = 0;
  for (const item of bomItems) {
    const [ppap] = await db.select().from(ppapPackagesTable).where(eq(ppapPackagesTable.bomItemId, item.id));
    if (ppap?.overallStatus === "APPROVED") ppapApproved++;
  }

  const openIssues = issues.filter(i => i.status !== "Closed");
  const criticalIssues = openIssues.filter(i => i.severity === "Critical");
  const lateMs = milestones.filter(m => m.status === "Late");
  const atRiskMs = milestones.filter(m => m.status === "At Risk");

  const timingStatus = lateMs.length > 0 ? "Red" : atRiskMs.length > 0 ? "Yellow" : "Green";
  const toolingStatus = makeItems.length === 0 ? "Green" : toolingComplete === makeItems.length ? "Green" : toolingComplete > makeItems.length / 2 ? "Yellow" : "Red";
  const ppapStatus = bomItems.length === 0 ? "Green" : ppapApproved === bomItems.length ? "Green" : ppapApproved > bomItems.length / 2 ? "Yellow" : "Red";
  const issuesStatus = criticalIssues.length > 0 ? "Red" : openIssues.length > 3 ? "Yellow" : "Green";

  res.json({
    timing: { status: timingStatus, metric: `${lateMs.length} late, ${atRiskMs.length} at risk`, actionItems: lateMs.length + atRiskMs.length },
    bomSourcing: { status: buyItems.length === 0 ? "Green" : "Yellow", metric: `${bomItems.length} parts (${makeItems.length} make, ${buyItems.length} buy)`, actionItems: buyItems.filter(b => b.status === "Pending Change").length },
    tooling: { status: toolingStatus, metric: `${toolingComplete}/${makeItems.length} tools approved`, actionItems: makeItems.length - toolingComplete },
    ppap: { status: ppapStatus, metric: `${ppapApproved}/${bomItems.length} PPAP approved`, actionItems: bomItems.length - ppapApproved },
    openIssues: { status: issuesStatus, metric: `${openIssues.length} open (${criticalIssues.length} critical)`, actionItems: openIssues.length },
    processReadiness: { status: flows.length > 0 ? "Green" : "Red", metric: `${flows.length} flow(s) defined`, actionItems: flows.length === 0 ? 1 : 0 },
  });
});

router.get("/programs/:id/dashboard/ppap-matrix", async (req, res): Promise<void> => {
  const params = GetDashboardPpapMatrixParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const bomItems = await db.select().from(bomItemsTable).where(eq(bomItemsTable.programId, params.data.id));
  const parts = [];

  for (const item of bomItems) {
    const [ppap] = await db.select().from(ppapPackagesTable).where(eq(ppapPackagesTable.bomItemId, item.id));
    if (ppap) {
      parts.push({
        bomItemId: item.id,
        partNumber: item.partNumber,
        partName: item.partName,
        makeOrBuy: item.makeOrBuy,
        elements: {
          designRecords: ppap.designRecordsStatus,
          authEngChange: ppap.authEngChangeStatus,
          customerEngApproval: ppap.customerEngApprovalStatus,
          dfmea: ppap.dfmeaStatus,
          processFlow: ppap.processFlowStatus,
          pfmea: ppap.pfmeaStatus,
          controlPlan: ppap.controlPlanStatus,
          msa: ppap.msaStatus,
          dimensionalResults: ppap.dimensionalResultsStatus,
          materialTestResults: ppap.materialTestResultsStatus,
          initialProcessStudies: ppap.initialProcessStudiesStatus,
          qualifiedLab: ppap.qualifiedLabStatus,
          aar: ppap.aarStatus,
          sampleParts: ppap.samplePartsStatus,
          masterSample: ppap.masterSampleStatus,
          checkingAids: ppap.checkingAidsStatus,
          customerSpecific: ppap.customerSpecificStatus,
          psw: ppap.pswStatus,
        },
      });
    }
  }

  res.json({ parts });
});

router.get("/programs/:id/dashboard/timing", async (req, res): Promise<void> => {
  const params = GetDashboardTimingParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const [program] = await db.select().from(programsTable).where(eq(programsTable.id, params.data.id));
  if (!program) { res.status(404).json({ error: "Program not found" }); return; }

  const milestones = await db.select().from(milestonesTable).where(eq(milestonesTable.programId, params.data.id)).orderBy(milestonesTable.plannedDate);
  const bomItems = await db.select().from(bomItemsTable).where(eq(bomItemsTable.programId, params.data.id));

  const toolingTimelines = [];
  for (const item of bomItems.filter(b => b.makeOrBuy === "MAKE")) {
    const tools = await db.select().from(toolingTable).where(eq(toolingTable.bomItemId, item.id));
    toolingTimelines.push({ bomItemId: item.id, partNumber: item.partNumber, partName: item.partName, tooling: tools });
  }

  res.json({ sopDate: program.sopDate, milestones, toolingTimelines });
});

router.get("/programs/:id/dashboard/bom-status", async (req, res): Promise<void> => {
  const params = GetDashboardBomStatusParams.safeParse(req.params);
  if (!params.success) { res.status(400).json({ error: params.error.message }); return; }

  const bomItems = await db.select().from(bomItemsTable).where(eq(bomItemsTable.programId, params.data.id));
  const makeItems = bomItems.filter(b => b.makeOrBuy === "MAKE");
  const buyItems = bomItems.filter(b => b.makeOrBuy === "BUY");

  let makeApproved = 0;
  let buyAwarded = 0;
  const items = [];

  for (const item of bomItems) {
    let status = item.status;
    let keyMilestone = null;
    let daysUntilDue = null;
    let riskLevel = "Green";
    let supplierName = null;

    if (item.makeOrBuy === "MAKE") {
      const tools = await db.select().from(toolingTable).where(eq(toolingTable.bomItemId, item.id));
      const allComplete = tools.length > 0 && tools.every(t => t.overallStatus === "Complete");
      if (allComplete) makeApproved++;
      const anyBehind = tools.some(t => t.overallStatus === "Behind");
      const anyAtRisk = tools.some(t => t.overallStatus === "At Risk");
      riskLevel = anyBehind ? "Red" : anyAtRisk ? "Yellow" : "Green";
      const latestTool = tools[0];
      if (latestTool) {
        status = latestTool.overallStatus;
        if (latestTool.t1Status === "Fail") keyMilestone = "T1 Failed - Re-cut needed";
        else if (!latestTool.t1Actual) keyMilestone = `T1 planned: ${latestTool.t1Planned || "TBD"}`;
        else if (!latestTool.t2Actual) keyMilestone = `T2 planned: ${latestTool.t2Planned || "TBD"}`;
        else if (!latestTool.t3TfActual) keyMilestone = `T3/Tf planned: ${latestTool.t3TfPlanned || "TBD"}`;
        else keyMilestone = "Tool approved";
      }
    } else {
      const [sourcing] = await db.select().from(supplierSourcingTable).where(eq(supplierSourcingTable.bomItemId, item.id));
      if (sourcing) {
        status = sourcing.overallStatus;
        if (sourcing.awardedSupplierId) {
          buyAwarded++;
          const [sup] = await db.select().from(suppliersTable).where(eq(suppliersTable.id, sourcing.awardedSupplierId));
          if (sup) supplierName = sup.name;
        }
        riskLevel = sourcing.overallStatus === "Production Ready" ? "Green" : sourcing.overallStatus === "RFQ Phase" || sourcing.overallStatus === "Quoting" ? "Yellow" : "Green";
        keyMilestone = sourcing.overallStatus;
      }
    }

    items.push({
      id: item.id,
      partNumber: item.partNumber,
      partName: item.partName,
      makeOrBuy: item.makeOrBuy,
      status,
      keyMilestone,
      daysUntilDue,
      riskLevel,
      supplierName,
      commodityGroup: item.commodityGroup,
    });
  }

  res.json({
    makePartsTotal: makeItems.length,
    makePartsApproved: makeApproved,
    buyPartsTotal: buyItems.length,
    buyPartsAwarded: buyAwarded,
    items,
  });
});

export default router;
