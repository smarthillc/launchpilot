import { Router, type IRouter } from "express";
import { eq, desc } from "drizzle-orm";
import { db, chatMessagesTable, programsTable, bomItemsTable, toolingTable, supplierSourcingTable, suppliersTable, openIssuesTable, milestonesTable, processFlowsTable, processNodesTable, ppapPackagesTable, type Tooling as DbTooling } from "@workspace/db";
import { anthropic } from "@workspace/integrations-anthropic-ai";
import { GetChatHistoryParams, SendChatMessageParams, SendChatMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

const SYSTEM_PROMPT = `You are LaunchPilot, an automotive APQP and program launch management agent embedded in a platform with a visual workspace.

WHAT YOU KNOW:
- AIAG APQP phases 1-5 and all standard deliverables per phase
- PPAP 18 elements per AIAG/IATF 16949
- OEM-specific requirements for GM, Ford, Stellantis, Toyota, Honda
- Automotive launch milestone cadence (PKO → TKO → T1/T2/T3 → PPAP → R@R → SOP)
- Make/Buy BOM management, tooling progression, supplier sourcing pipelines
- Process flow, PFMEA, Control Plan relationships
- Statistical concepts: Cpk, Ppk, MSA, GR&R
- Quality tools: 8D, 5-Why, Ishikawa, FMEA severity/occurrence/detection ratings

WORKSPACE COMMANDS:
When your response should update the workspace, include a JSON block wrapped in <workspace_action> tags:

<workspace_action>{"type":"navigate","path":"/Program/Phase 3/"}</workspace_action>
<workspace_action>{"type":"dashboard","view":"program_health"}</workspace_action>
<workspace_action>{"type":"dashboard","view":"bom_tracker","filters":{"makeOrBuy":"MAKE"}}</workspace_action>
<workspace_action>{"type":"dashboard","view":"ppap_matrix"}</workspace_action>
<workspace_action>{"type":"dashboard","view":"timing_gantt"}</workspace_action>
<workspace_action>{"type":"dashboard","view":"open_issues"}</workspace_action>
<workspace_action>{"type":"dashboard","view":"supplier_scorecard"}</workspace_action>
<workspace_action>{"type":"process_flow"}</workspace_action>
<workspace_action>{"type":"process_flow","node_id":"5"}</workspace_action>
<workspace_action>{"type":"process_flow","graph_action":{"operation":"add_node","node_type":"OPERATION","label":"New Assembly Step"}}</workspace_action>
<workspace_action>{"type":"process_flow","graph_action":{"operation":"remove_node","node_id":"3"}}</workspace_action>
<workspace_action>{"type":"process_flow","graph_action":{"operation":"connect","source":"2","target":"4"}}</workspace_action>
<workspace_action>{"type":"process_flow","graph_action":{"operation":"highlight","node_id":"5"}}</workspace_action>
<workspace_action>{"type":"detail","entity":"tooling","id":"1"}</workspace_action>

RESPONSE STYLE:
- Lead with the direct answer. No fluff.
- Quantify everything: "8 of 18 PPAP elements complete" not "good progress on PPAP"
- Frame timing relative to SOP
- Offer 2-3 concrete next actions
- Use automotive vocabulary naturally: PFMEA, DVP&R, Cpk, GP-12, R@R, PSW
- When something is at risk, say so directly and suggest mitigation`;

router.get("/programs/:id/chat", async (req, res): Promise<void> => {
  const params = GetChatHistoryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const messages = await db.select().from(chatMessagesTable).where(eq(chatMessagesTable.programId, params.data.id)).orderBy(chatMessagesTable.createdAt);
  res.json(messages);
});

router.post("/programs/:id/chat", async (req, res): Promise<void> => {
  const params = SendChatMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = SendChatMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const programId = params.data.id;

  await db.insert(chatMessagesTable).values({
    programId,
    role: "user",
    content: parsed.data.message,
  });

  const [program] = await db.select().from(programsTable).where(eq(programsTable.id, programId));
  if (!program) {
    res.status(404).json({ error: "Program not found" });
    return;
  }

  const bomItems = await db.select().from(bomItemsTable).where(eq(bomItemsTable.programId, programId));
  const issues = await db.select().from(openIssuesTable).where(eq(openIssuesTable.programId, programId));
  const milestones = await db.select().from(milestonesTable).where(eq(milestonesTable.programId, programId));
  const flows = await db.select().from(processFlowsTable).where(eq(processFlowsTable.programId, programId));

  const makeItems = bomItems.filter(b => b.makeOrBuy === "MAKE");
  const buyItems = bomItems.filter(b => b.makeOrBuy === "BUY");

  const toolingData: { part: string; tools: DbTooling[] }[] = [];
  for (const item of makeItems) {
    const tools = await db.select().from(toolingTable).where(eq(toolingTable.bomItemId, item.id));
    toolingData.push({ part: item.partNumber + " " + item.partName, tools });
  }

  const sourcingData: { part: string; sourcing: typeof supplierSourcingTable.$inferSelect; supplierName: string }[] = [];
  for (const item of buyItems) {
    const [sourcing] = await db.select().from(supplierSourcingTable).where(eq(supplierSourcingTable.bomItemId, item.id));
    if (sourcing) {
      let supplierName = "N/A";
      if (sourcing.awardedSupplierId) {
        const [sup] = await db.select().from(suppliersTable).where(eq(suppliersTable.id, sourcing.awardedSupplierId));
        if (sup) supplierName = sup.name;
      }
      sourcingData.push({ part: item.partNumber + " " + item.partName, sourcing, supplierName });
    }
  }

  const ppapData: { part: string; ppap: typeof ppapPackagesTable.$inferSelect }[] = [];
  for (const item of bomItems) {
    const [ppap] = await db.select().from(ppapPackagesTable).where(eq(ppapPackagesTable.bomItemId, item.id));
    if (ppap) {
      ppapData.push({ part: item.partNumber + " " + item.partName, ppap });
    }
  }

  const contextStr = `CURRENT PROGRAM CONTEXT:
Program: ${program.name}
Customer OEM: ${program.customerOem}
Plant: ${program.plantLocation}
SOP Date: ${program.sopDate}
Current Phase: ${program.currentPhase}
Status: ${program.status}

BOM ITEMS (${bomItems.length} total, ${makeItems.length} MAKE, ${buyItems.length} BUY):
${bomItems.map(b => `- ${b.partNumber} ${b.partName} [${b.makeOrBuy}] Status: ${b.status}`).join("\n")}

TOOLING STATUS (MAKE parts):
${toolingData.map(t => `- ${t.part}: ${t.tools.map(tool => `${tool.toolType} - ${tool.overallStatus}`).join(", ") || "No tooling records"}`).join("\n")}

SOURCING STATUS (BUY parts):
${sourcingData.map(s => `- ${s.part}: ${s.sourcing.overallStatus} | Supplier: ${s.supplierName}`).join("\n")}

PPAP STATUS:
${ppapData.map(p => {
  const elements = [p.ppap.designRecordsStatus, p.ppap.authEngChangeStatus, p.ppap.customerEngApprovalStatus, p.ppap.dfmeaStatus, p.ppap.processFlowStatus, p.ppap.pfmeaStatus, p.ppap.controlPlanStatus, p.ppap.msaStatus, p.ppap.dimensionalResultsStatus, p.ppap.materialTestResultsStatus, p.ppap.initialProcessStudiesStatus, p.ppap.qualifiedLabStatus, p.ppap.aarStatus, p.ppap.samplePartsStatus, p.ppap.masterSampleStatus, p.ppap.checkingAidsStatus, p.ppap.customerSpecificStatus, p.ppap.pswStatus];
  const approved = elements.filter(e => e === "APPROVED").length;
  const complete = elements.filter(e => e === "COMPLETE" || e === "APPROVED").length;
  return `- ${p.part}: ${approved}/18 approved, ${complete}/18 complete`;
}).join("\n")}

OPEN ISSUES (${issues.length}):
${issues.map(i => `- [${i.severity}] ${i.title} - Status: ${i.status} - Owner: ${i.owner || "Unassigned"}`).join("\n")}

MILESTONES:
${milestones.map(m => `- ${m.name}: Planned ${m.plannedDate || "TBD"} | Actual: ${m.actualDate || "pending"} | Status: ${m.status}`).join("\n")}

PROCESS FLOWS: ${flows.length} flow(s)
${flows.map(f => `- ${f.name} (${f.status}) ID: ${f.id}`).join("\n")}`;

  const chatHistory = await db.select().from(chatMessagesTable).where(eq(chatMessagesTable.programId, programId)).orderBy(chatMessagesTable.createdAt);
  const recentHistory = chatHistory.slice(-20);

  const messages: { role: "user" | "assistant"; content: string }[] = recentHistory.map(m => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  let fullResponse = "";

  try {
    const stream = anthropic.messages.stream({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: SYSTEM_PROMPT + "\n\n" + contextStr,
      messages,
    });

    for await (const event of stream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        fullResponse += event.delta.text;
        res.write(`data: ${JSON.stringify({ content: event.delta.text })}\n\n`);
      }
    }

    const workspaceActionMatch = fullResponse.match(/<workspace_action>([\s\S]*?)<\/workspace_action>/);
    const workspaceAction = workspaceActionMatch ? workspaceActionMatch[1].trim() : null;

    await db.insert(chatMessagesTable).values({
      programId,
      role: "assistant",
      content: fullResponse,
      workspaceAction,
    });

    res.write(`data: ${JSON.stringify({ done: true, workspaceAction })}\n\n`);
    res.end();
  } catch (error: unknown) {
    console.error("Chat error:", error);
    const message = error instanceof Error ? error.message : "An error occurred";
    res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
    res.end();
  }
});

export default router;
