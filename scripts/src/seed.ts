import { db, programsTable, bomItemsTable, toolingTable, suppliersTable, supplierSourcingTable, processFlowsTable, processNodesTable, processEdgesTable, ppapPackagesTable, openIssuesTable, milestonesTable, chatMessagesTable } from "@workspace/db";

async function seed() {
  console.log("Seeding J78 Platform demo data...");

  const [program] = await db.insert(programsTable).values({
    name: "J78 Platform",
    customerOem: "General Motors",
    plantLocation: "Springfield Assembly",
    sopDate: "2027-03-15",
    currentPhase: 3,
    status: "Yellow",
  }).returning();

  console.log(`Created program: ${program.name} (ID: ${program.id})`);

  const [supplierA] = await db.insert(suppliersTable).values({
    name: "Magna International",
    code: "MAG-001",
    location: "Aurora, ON",
    contactName: "Sarah Chen",
    contactEmail: "s.chen@magna.com",
    contactPhone: "905-555-0101",
    commodities: ["Stampings", "Closures", "Body Structures"],
    riskRating: "Low",
    qualityScore: 92,
    deliveryScore: 88,
  }).returning();

  const [supplierB] = await db.insert(suppliersTable).values({
    name: "Continental AG",
    code: "CON-002",
    location: "Hanover, Germany",
    contactName: "Klaus Weber",
    contactEmail: "k.weber@continental.com",
    contactPhone: "+49-511-555-0202",
    commodities: ["Electronics", "Sensors", "Interior"],
    riskRating: "Low",
    qualityScore: 95,
    deliveryScore: 91,
  }).returning();

  const [supplierC] = await db.insert(suppliersTable).values({
    name: "Toyoda Gosei",
    code: "TGI-003",
    location: "Nagoya, Japan",
    contactName: "Yuki Tanaka",
    contactEmail: "y.tanaka@toyodagosei.co.jp",
    contactPhone: "+81-52-555-0303",
    commodities: ["Rubber", "Sealing", "Weatherstrips"],
    riskRating: "Medium",
    qualityScore: 87,
    deliveryScore: 82,
  }).returning();

  const [supplierD] = await db.insert(suppliersTable).values({
    name: "Gentex Corporation",
    code: "GEN-004",
    location: "Zeeland, MI",
    contactName: "Mike Roberts",
    contactEmail: "m.roberts@gentex.com",
    contactPhone: "616-555-0404",
    commodities: ["Mirrors", "Electronics", "Vision Systems"],
    riskRating: "Low",
    qualityScore: 96,
    deliveryScore: 94,
  }).returning();

  const [supplierE] = await db.insert(suppliersTable).values({
    name: "Flex-N-Gate",
    code: "FNG-005",
    location: "Urbana, IL",
    contactName: "David Kim",
    contactEmail: "d.kim@flexngate.com",
    contactPhone: "217-555-0505",
    commodities: ["Bumpers", "Lighting", "Exterior Trim"],
    riskRating: "Medium",
    qualityScore: 84,
    deliveryScore: 79,
  }).returning();

  const makePartsDefs = [
    { partNumber: "J78-BIW-001", partName: "Body Side Outer Panel - LH", commodityGroup: "Body Stampings" },
    { partNumber: "J78-BIW-002", partName: "Body Side Outer Panel - RH", commodityGroup: "Body Stampings" },
    { partNumber: "J78-STR-003", partName: "Front Rail Assembly", commodityGroup: "Structural" },
    { partNumber: "J78-STR-004", partName: "Rocker Panel Inner - LH", commodityGroup: "Structural" },
    { partNumber: "J78-CLS-005", partName: "Hood Inner Panel", commodityGroup: "Closures" },
    { partNumber: "J78-CLS-006", partName: "Liftgate Inner Panel", commodityGroup: "Closures" },
    { partNumber: "J78-FRM-007", partName: "Instrument Panel Beam", commodityGroup: "IP/Cockpit" },
  ];

  const buyPartsDefs = [
    { partNumber: "J78-EXT-008", partName: "Front Bumper Fascia", commodityGroup: "Exterior Trim", supplierId: supplierE.id },
    { partNumber: "J78-EXT-009", partName: "Rear Bumper Fascia", commodityGroup: "Exterior Trim", supplierId: supplierE.id },
    { partNumber: "J78-ELC-010", partName: "BCM Module", commodityGroup: "Electronics", supplierId: supplierB.id },
    { partNumber: "J78-MIR-011", partName: "Auto-Dimming Mirror Assembly", commodityGroup: "Vision Systems", supplierId: supplierD.id },
    { partNumber: "J78-SEL-012", partName: "Door Weatherstrip Set", commodityGroup: "Sealing", supplierId: supplierC.id },
    { partNumber: "J78-EXT-013", partName: "Headlamp Assembly - LH", commodityGroup: "Lighting", supplierId: supplierE.id },
  ];

  const makeParts = [];
  for (const def of makePartsDefs) {
    const [item] = await db.insert(bomItemsTable).values({
      programId: program.id,
      partNumber: def.partNumber,
      partName: def.partName,
      makeOrBuy: "MAKE",
      commodityGroup: def.commodityGroup,
      revisionLevel: "B",
      status: "Active",
    }).returning();
    makeParts.push(item);
  }

  const buyParts = [];
  for (const def of buyPartsDefs) {
    const [item] = await db.insert(bomItemsTable).values({
      programId: program.id,
      partNumber: def.partNumber,
      partName: def.partName,
      makeOrBuy: "BUY",
      commodityGroup: def.commodityGroup,
      revisionLevel: "A",
      status: "Active",
    }).returning();
    buyParts.push({ ...item, supplierId: def.supplierId });
  }

  console.log(`Created ${makeParts.length} MAKE parts, ${buyParts.length} BUY parts`);

  const toolingDefs = [
    { idx: 0, toolType: "Progressive Die", toolBuilder: "Schuler Inc.", cavitation: "Single", costQuoted: "2450000", overallStatus: "On Track", t1Status: "Pass" },
    { idx: 1, toolType: "Progressive Die", toolBuilder: "Schuler Inc.", cavitation: "Single", costQuoted: "2450000", overallStatus: "On Track", t1Status: "Pass" },
    { idx: 2, toolType: "Transfer Die", toolBuilder: "Komatsu", cavitation: "Single", costQuoted: "1800000", overallStatus: "Behind", t1Status: "Fail" },
    { idx: 3, toolType: "Progressive Die", toolBuilder: "Schuler Inc.", cavitation: "Single", costQuoted: "950000", overallStatus: "On Track", t1Status: null },
    { idx: 4, toolType: "Draw Die", toolBuilder: "Hyundai WIA", cavitation: "Single", costQuoted: "1200000", overallStatus: "At Risk", t1Status: null },
    { idx: 5, toolType: "Draw Die", toolBuilder: "Hyundai WIA", cavitation: "Single", costQuoted: "1100000", overallStatus: "On Track", t1Status: "Pass" },
    { idx: 6, toolType: "Injection Mold", toolBuilder: "Milacron", cavitation: "Dual", costQuoted: "750000", overallStatus: "Complete", t1Status: "Pass" },
  ];

  for (const def of toolingDefs) {
    await db.insert(toolingTable).values({
      bomItemId: makeParts[def.idx].id,
      toolType: def.toolType,
      toolDescription: `${def.toolType} for ${makeParts[def.idx].partName}`,
      toolBuilder: def.toolBuilder,
      toolLocation: "Springfield Assembly",
      cavitation: def.cavitation,
      designReleasePlanned: "2026-01-15",
      designReleaseActual: "2026-01-20",
      steelCutPlanned: "2026-03-01",
      steelCutActual: def.overallStatus === "Complete" ? "2026-03-05" : null,
      t1Planned: "2026-06-15",
      t1Actual: def.t1Status ? "2026-06-20" : null,
      t1Status: def.t1Status,
      t1Notes: def.t1Status === "Fail" ? "Dimensional issue on flange. Re-cut required." : def.t1Status === "Pass" ? "All dimensions within spec" : null,
      t2Planned: "2026-08-15",
      t2Actual: def.overallStatus === "Complete" ? "2026-08-18" : null,
      t2Status: def.overallStatus === "Complete" ? "Pass" : null,
      t3TfPlanned: "2026-10-15",
      t3TfActual: def.overallStatus === "Complete" ? "2026-10-12" : null,
      t3TfStatus: def.overallStatus === "Complete" ? "Pass" : null,
      toolApprovalDate: def.overallStatus === "Complete" ? "2026-11-01" : null,
      overallStatus: def.overallStatus,
      costQuoted: def.costQuoted,
      poNumber: `PO-J78-T-${100 + def.idx}`,
    });
  }

  console.log("Created tooling records");

  const sourcingStatuses = ["Awarded", "PPAP Phase", "Awarded", "Production Ready", "Quoting", "Awarded"];
  for (let i = 0; i < buyParts.length; i++) {
    const bp = buyParts[i];
    const status = sourcingStatuses[i];
    await db.insert(supplierSourcingTable).values({
      bomItemId: bp.id,
      rfqSentDate: "2025-09-01",
      rfqSentTo: [bp.supplierId.toString()],
      dataPacketSentDate: "2025-09-15",
      quoteDueDate: "2025-10-15",
      awardedSupplierId: status !== "Quoting" ? bp.supplierId : null,
      awardDate: status !== "Quoting" ? "2025-11-01" : null,
      awardRationale: status !== "Quoting" ? "Best cost/quality/delivery combination" : null,
      poNumber: status !== "Quoting" ? `PO-J78-S-${200 + i}` : null,
      poValue: status !== "Quoting" ? "125000" : null,
      toolKickOffDate: status !== "Quoting" ? "2025-12-01" : null,
      firstSamplesDue: "2026-06-01",
      firstSamplesReceived: status === "PPAP Phase" || status === "Production Ready" ? "2026-06-10" : null,
      ppapSubmissionDue: "2026-09-01",
      ppapSubmissionActual: status === "Production Ready" ? "2026-08-28" : null,
      ppapStatus: status === "Production Ready" ? "APPROVED" : status === "PPAP Phase" ? "SUBMITTED" : null,
      overallStatus: status,
    });
  }

  console.log("Created sourcing records");

  const ppapStatuses = [
    { overallStatus: "IN_PROGRESS", designRecords: "APPROVED", authEngChange: "APPROVED", customerEngApproval: "APPROVED", dfmea: "APPROVED", processFlow: "COMPLETE", pfmea: "IN_PROGRESS", controlPlan: "IN_PROGRESS", msa: "NOT_STARTED" },
    { overallStatus: "IN_PROGRESS", designRecords: "APPROVED", authEngChange: "APPROVED", customerEngApproval: "APPROVED", dfmea: "APPROVED", processFlow: "COMPLETE", pfmea: "IN_PROGRESS", controlPlan: "IN_PROGRESS", msa: "NOT_STARTED" },
    { overallStatus: "NOT_STARTED", designRecords: "IN_PROGRESS", authEngChange: "NOT_STARTED", customerEngApproval: "NOT_STARTED", dfmea: "IN_PROGRESS", processFlow: "NOT_STARTED", pfmea: "NOT_STARTED", controlPlan: "NOT_STARTED", msa: "NOT_STARTED" },
    { overallStatus: "IN_PROGRESS", designRecords: "APPROVED", authEngChange: "NA", customerEngApproval: "APPROVED", dfmea: "APPROVED", processFlow: "APPROVED", pfmea: "COMPLETE", controlPlan: "IN_PROGRESS", msa: "NOT_STARTED" },
    { overallStatus: "IN_PROGRESS", designRecords: "APPROVED", authEngChange: "NA", customerEngApproval: "COMPLETE", dfmea: "COMPLETE", processFlow: "IN_PROGRESS", pfmea: "NOT_STARTED", controlPlan: "NOT_STARTED", msa: "NOT_STARTED" },
    { overallStatus: "APPROVED", designRecords: "APPROVED", authEngChange: "APPROVED", customerEngApproval: "APPROVED", dfmea: "APPROVED", processFlow: "APPROVED", pfmea: "APPROVED", controlPlan: "APPROVED", msa: "APPROVED" },
    { overallStatus: "APPROVED", designRecords: "APPROVED", authEngChange: "NA", customerEngApproval: "APPROVED", dfmea: "APPROVED", processFlow: "APPROVED", pfmea: "APPROVED", controlPlan: "APPROVED", msa: "APPROVED" },
  ];

  const allParts = [...makeParts, ...buyParts];
  for (let i = 0; i < allParts.length; i++) {
    const ppap = ppapStatuses[i % ppapStatuses.length];
    await db.insert(ppapPackagesTable).values({
      bomItemId: allParts[i].id,
      submissionLevel: 3,
      customerDueDate: "2027-01-15",
      designRecordsStatus: ppap.designRecords,
      authEngChangeStatus: ppap.authEngChange,
      customerEngApprovalStatus: ppap.customerEngApproval,
      dfmeaStatus: ppap.dfmea,
      processFlowStatus: ppap.processFlow,
      pfmeaStatus: ppap.pfmea,
      controlPlanStatus: ppap.controlPlan,
      msaStatus: ppap.msa,
      dimensionalResultsStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      materialTestResultsStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      initialProcessStudiesStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      qualifiedLabStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      aarStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      samplePartsStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "IN_PROGRESS",
      masterSampleStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      checkingAidsStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      customerSpecificStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NA",
      pswStatus: ppap.overallStatus === "APPROVED" ? "APPROVED" : "NOT_STARTED",
      overallStatus: ppap.overallStatus,
    });
  }

  console.log("Created PPAP packages");

  const [flow] = await db.insert(processFlowsTable).values({
    programId: program.id,
    name: "J78 Body Assembly Process Flow",
    version: 1,
    status: "Active",
  }).returning();

  const nodeDefs = [
    { nodeType: "RECEIVE", stepNumber: 10, operationName: "Receive Raw Coils", positionX: "0", positionY: "0", cycleTime: null },
    { nodeType: "STORAGE", stepNumber: 20, operationName: "Store Raw Material", positionX: "250", positionY: "0", cycleTime: null },
    { nodeType: "OPERATION", stepNumber: 30, operationName: "Blank & Form Body Sides", positionX: "500", positionY: "0", cycleTime: 45 },
    { nodeType: "INSPECTION", stepNumber: 40, operationName: "CMM Dimensional Check", positionX: "750", positionY: "0", cycleTime: 120 },
    { nodeType: "DECISION", stepNumber: 50, operationName: "Dimensional OK?", positionX: "750", positionY: "200", cycleTime: null },
    { nodeType: "REWORK", stepNumber: 55, operationName: "Re-strike / Spot Repair", positionX: "500", positionY: "200", cycleTime: 60 },
    { nodeType: "OPERATION", stepNumber: 60, operationName: "Weld Sub-Assemblies", positionX: "1000", positionY: "0", cycleTime: 90 },
    { nodeType: "OPERATION", stepNumber: 70, operationName: "Final Body Assembly", positionX: "1250", positionY: "0", cycleTime: 120 },
    { nodeType: "INSPECTION", stepNumber: 80, operationName: "Final Audit & Gap/Flush", positionX: "1500", positionY: "0", cycleTime: 180 },
    { nodeType: "SHIP", stepNumber: 90, operationName: "Ship to Paint", positionX: "1750", positionY: "0", cycleTime: null },
  ];

  const nodes = [];
  for (const def of nodeDefs) {
    const [node] = await db.insert(processNodesTable).values({
      processFlowId: flow.id,
      nodeType: def.nodeType,
      stepNumber: def.stepNumber,
      operationName: def.operationName,
      operationDescription: `Step ${def.stepNumber}: ${def.operationName}`,
      positionX: def.positionX,
      positionY: def.positionY,
      cycleTimeSeconds: def.cycleTime,
    }).returning();
    nodes.push(node);
  }

  const edgeDefs = [
    { source: 0, target: 1 },
    { source: 1, target: 2 },
    { source: 2, target: 3 },
    { source: 3, target: 4 },
    { source: 4, target: 5, label: "NG" },
    { source: 5, target: 2 },
    { source: 4, target: 6, label: "OK" },
    { source: 6, target: 7 },
    { source: 7, target: 8 },
    { source: 8, target: 9 },
  ];

  for (const def of edgeDefs) {
    await db.insert(processEdgesTable).values({
      processFlowId: flow.id,
      sourceNodeId: nodes[def.source].id,
      targetNodeId: nodes[def.target].id,
      edgeType: def.label ? "CONDITIONAL" : "STANDARD",
      label: def.label || null,
    });
  }

  console.log("Created process flow with nodes and edges");

  await db.insert(openIssuesTable).values([
    {
      programId: program.id,
      bomItemId: makeParts[2].id,
      title: "Front Rail T1 Dimensional Failure",
      description: "J78-STR-003 Front Rail Assembly failed T1 dimensional check. Flange dimension out of tolerance by 0.8mm. Steel re-cut required.",
      severity: "Critical",
      status: "Open",
      owner: "Mike Santos",
      dueDate: "2026-04-15",
      containmentAction: "Using hand-reworked parts for prototype builds",
      rootCause: "Die simulation did not account for springback on AHSS material",
    },
    {
      programId: program.id,
      title: "Hood Inner Panel Tool Risk",
      bomItemId: makeParts[4].id,
      description: "J78-CLS-005 draw die at risk due to Hyundai WIA capacity constraints. Lead time may extend 3 weeks.",
      severity: "Major",
      status: "Open",
      owner: "Lisa Park",
      dueDate: "2026-05-01",
    },
    {
      programId: program.id,
      title: "Door Weatherstrip Supplier Quality Concern",
      bomItemId: buyParts[4].id,
      description: "Toyoda Gosei quality score trending down. Last 3 shipments had CPK below 1.33 on critical dimension.",
      severity: "Major",
      status: "In Progress",
      owner: "Sarah Chen",
      dueDate: "2026-04-30",
      containmentAction: "100% inspection at receiving dock",
    },
    {
      programId: program.id,
      title: "Headlamp Assembly Quote Delayed",
      bomItemId: buyParts[5].id,
      description: "Flex-N-Gate quote for J78-EXT-013 headlamp assembly overdue by 2 weeks. Multiple follow-ups sent.",
      severity: "Minor",
      status: "Open",
      owner: "David Kim",
      dueDate: "2026-04-01",
    },
    {
      programId: program.id,
      title: "PFMEA Review Backlog",
      description: "6 of 13 parts have incomplete PFMEA reviews. Engineering team capacity constrained with J78 and K92 overlap.",
      severity: "Major",
      status: "Open",
      owner: "Tom Bradley",
      dueDate: "2026-06-01",
    },
  ]);

  console.log("Created open issues");

  await db.insert(milestonesTable).values([
    { programId: program.id, name: "Program Kick-Off (PKO)", sopOffsetWeeks: -104, plannedDate: "2025-03-15", actualDate: "2025-03-15", status: "Complete" },
    { programId: program.id, name: "Tool Kick-Off (TKO)", sopOffsetWeeks: -78, plannedDate: "2025-09-15", actualDate: "2025-09-22", status: "Complete" },
    { programId: program.id, name: "Design Freeze", sopOffsetWeeks: -65, plannedDate: "2025-12-15", actualDate: "2025-12-20", status: "Complete" },
    { programId: program.id, name: "T1 Trial Start", sopOffsetWeeks: -39, plannedDate: "2026-06-15", actualDate: null, status: "On Track" },
    { programId: program.id, name: "T2 Trial Start", sopOffsetWeeks: -30, plannedDate: "2026-08-15", actualDate: null, status: "On Track" },
    { programId: program.id, name: "T3/Tf Trial Start", sopOffsetWeeks: -22, plannedDate: "2026-10-15", actualDate: null, status: "At Risk" },
    { programId: program.id, name: "PPAP Submission Due", sopOffsetWeeks: -13, plannedDate: "2026-12-15", actualDate: null, status: "On Track" },
    { programId: program.id, name: "Run @ Rate (R@R)", sopOffsetWeeks: -8, plannedDate: "2027-01-15", actualDate: null, status: "On Track" },
    { programId: program.id, name: "GP-12 Start", sopOffsetWeeks: -4, plannedDate: "2027-02-15", actualDate: null, status: "On Track" },
    { programId: program.id, name: "Start of Production (SOP)", sopOffsetWeeks: 0, plannedDate: "2027-03-15", actualDate: null, status: "On Track" },
  ]);

  console.log("Created milestones");

  await db.insert(chatMessagesTable).values({
    programId: program.id,
    role: "assistant",
    content: "Welcome to the J78 Platform launch workspace. I'm LaunchPilot, your APQP launch management agent. The program is currently in Phase 3 — Process Design & Development. SOP is March 15, 2027 — 52 weeks from today. Here's a quick status: 13 BOM parts tracked (7 MAKE, 6 BUY), 5 open issues including a critical T1 failure on the Front Rail Assembly, and PPAP progress is in early stages. How can I help you today?",
  });

  console.log("Seed complete!");
}

seed().catch(console.error).then(() => process.exit(0));
