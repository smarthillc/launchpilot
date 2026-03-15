import { useGetProgram, useListBomItems, useListTooling, useGetPpap } from "@workspace/api-client-react";
import type { BomItem, Tooling } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Folder, FolderOpen, FileText, Settings, Truck, FileCheck, ChevronRight, ChevronDown, Wrench, ShoppingCart } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface TreeNodeProps {
  name: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  children?: ReactNode;
  isDefaultOpen?: boolean;
  statusColor?: string;
  onClick?: () => void;
}

function TreeNode({ name, icon: Icon, children, isDefaultOpen = false, statusColor, onClick }: TreeNodeProps) {
  const [isOpen, setIsOpen] = useState(isDefaultOpen);

  return (
    <div className="select-none">
      <div
        className="flex items-center gap-2 py-1.5 px-2 hover:bg-slate-800/50 rounded cursor-pointer text-sm text-slate-300 transition-colors group"
        onClick={() => { setIsOpen(!isOpen); onClick?.(); }}
      >
        <span className="w-4 flex justify-center text-slate-500">
          {children ? (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : null}
        </span>
        <Icon size={16} className={cn("text-slate-400 group-hover:text-blue-400 transition-colors", isOpen && "text-blue-400")} />
        <span className="truncate">{name}</span>
        {statusColor && (
          <span className={cn("w-2 h-2 rounded-full ml-auto shrink-0",
            statusColor === "green" ? "bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" :
            statusColor === "amber" ? "bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]" :
            statusColor === "red" ? "bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" :
            "bg-slate-500"
          )} />
        )}
      </div>
      {isOpen && children && (
        <div className="ml-5 pl-2 border-l border-slate-700/50 mt-1 space-y-0.5">
          {children}
        </div>
      )}
    </div>
  );
}

function MakePartNode({ part }: { part: BomItem }) {
  const { data: tooling } = useListTooling(part.id);
  const { data: ppap } = useGetPpap(part.id);

  const toolingStatus = tooling?.length
    ? tooling.every((t: Tooling) => t.overallStatus === "Complete") ? "green"
      : tooling.some((t: Tooling) => t.overallStatus === "Behind") ? "red"
      : tooling.some((t: Tooling) => t.overallStatus === "At Risk") ? "amber"
      : "green"
    : "slate";

  const ppapStatus = ppap
    ? ppap.overallStatus === "APPROVED" ? "green"
      : ppap.overallStatus === "IN_PROGRESS" ? "amber"
      : ppap.overallStatus === "REJECTED" ? "red"
      : "slate"
    : "slate";

  return (
    <TreeNode name={`${part.partNumber} — ${part.partName}`} icon={Settings} statusColor={toolingStatus}>
      <TreeNode name="Tooling" icon={Wrench} statusColor={toolingStatus}>
        {tooling?.map((tool: Tooling) => (
          <TreeNode
            key={tool.id}
            name={`${tool.toolType} — ${tool.overallStatus}`}
            icon={FileText}
            statusColor={
              tool.overallStatus === "Complete" ? "green" :
              tool.overallStatus === "Behind" ? "red" :
              tool.overallStatus === "At Risk" ? "amber" : "slate"
            }
          />
        ))}
        {(!tooling || tooling.length === 0) && (
          <TreeNode name="No tooling records" icon={FileText} />
        )}
      </TreeNode>
      <TreeNode name="PPAP Package" icon={FileCheck} statusColor={ppapStatus}>
        {ppap && (
          <>
            <TreeNode name={`Design Records: ${ppap.designRecordsStatus}`} icon={FileText} statusColor={ppap.designRecordsStatus === "APPROVED" ? "green" : ppap.designRecordsStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`DFMEA: ${ppap.dfmeaStatus}`} icon={FileText} statusColor={ppap.dfmeaStatus === "APPROVED" ? "green" : ppap.dfmeaStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`Process Flow: ${ppap.processFlowStatus}`} icon={FileText} statusColor={ppap.processFlowStatus === "APPROVED" ? "green" : ppap.processFlowStatus === "IN_PROGRESS" || ppap.processFlowStatus === "COMPLETE" ? "amber" : "slate"} />
            <TreeNode name={`PFMEA: ${ppap.pfmeaStatus}`} icon={FileText} statusColor={ppap.pfmeaStatus === "APPROVED" ? "green" : ppap.pfmeaStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`Control Plan: ${ppap.controlPlanStatus}`} icon={FileText} statusColor={ppap.controlPlanStatus === "APPROVED" ? "green" : ppap.controlPlanStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`PSW: ${ppap.pswStatus}`} icon={FileText} statusColor={ppap.pswStatus === "APPROVED" ? "green" : ppap.pswStatus === "IN_PROGRESS" ? "amber" : "slate"} />
          </>
        )}
      </TreeNode>
    </TreeNode>
  );
}

function BuyPartNode({ part }: { part: BomItem }) {
  const { data: ppap } = useGetPpap(part.id);

  const ppapStatus = ppap
    ? ppap.overallStatus === "APPROVED" ? "green"
      : ppap.overallStatus === "IN_PROGRESS" ? "amber"
      : ppap.overallStatus === "REJECTED" ? "red"
      : "slate"
    : "slate";

  return (
    <TreeNode name={`${part.partNumber} — ${part.partName}`} icon={Truck} statusColor={ppapStatus}>
      <TreeNode name="Sourcing" icon={ShoppingCart}>
        <TreeNode name="RFQ Package" icon={FileText} />
        <TreeNode name="Supplier Quotes" icon={FileText} />
      </TreeNode>
      <TreeNode name="PPAP Package" icon={FileCheck} statusColor={ppapStatus}>
        {ppap && (
          <>
            <TreeNode name={`Design Records: ${ppap.designRecordsStatus}`} icon={FileText} statusColor={ppap.designRecordsStatus === "APPROVED" ? "green" : ppap.designRecordsStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`DFMEA: ${ppap.dfmeaStatus}`} icon={FileText} statusColor={ppap.dfmeaStatus === "APPROVED" ? "green" : ppap.dfmeaStatus === "IN_PROGRESS" ? "amber" : "slate"} />
            <TreeNode name={`PSW: ${ppap.pswStatus}`} icon={FileText} statusColor={ppap.pswStatus === "APPROVED" ? "green" : ppap.pswStatus === "IN_PROGRESS" ? "amber" : "slate"} />
          </>
        )}
      </TreeNode>
    </TreeNode>
  );
}

export function NavigatorTab() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data: program, isLoading: progLoading } = useGetProgram(programId as number, { query: { enabled: !!programId } });
  const { data: bomItems, isLoading: bomLoading } = useListBomItems(programId as number, undefined, { query: { enabled: !!programId } });

  if (!programId) return <div className="p-8 text-slate-500 text-center">Select a program</div>;
  if (progLoading || bomLoading) return <div className="p-8 text-slate-500">Loading structure...</div>;

  const makeParts = bomItems?.filter((i: BomItem) => i.makeOrBuy === 'MAKE') || [];
  const buyParts = bomItems?.filter((i: BomItem) => i.makeOrBuy === 'BUY') || [];

  return (
    <div className="h-full overflow-y-auto p-4 bg-slate-900/50">
      <div className="mb-4 pb-2 border-b border-slate-800">
        <h3 className="font-semibold text-slate-200">{program?.name || "Program Workspace"}</h3>
        <p className="text-xs text-slate-500">Project Directory — {bomItems?.length || 0} parts</p>
      </div>

      <div className="space-y-1">
        <TreeNode name="Program Management" icon={FolderOpen} isDefaultOpen>
          <TreeNode name="Master Timing Chart" icon={FileText} />
          <TreeNode name="Team Contacts" icon={FileText} />
          <TreeNode name="Gate Reviews" icon={Folder} />
        </TreeNode>

        <TreeNode name="BOM" icon={FolderOpen} isDefaultOpen>
          <TreeNode name={`MAKE Parts (${makeParts.length})`} icon={FolderOpen} isDefaultOpen>
            {makeParts.map((part: BomItem) => (
              <MakePartNode key={part.id} part={part} />
            ))}
          </TreeNode>

          <TreeNode name={`BUY Parts (${buyParts.length})`} icon={FolderOpen} isDefaultOpen>
            {buyParts.map((part: BomItem) => (
              <BuyPartNode key={part.id} part={part} />
            ))}
          </TreeNode>
        </TreeNode>

        <TreeNode name="Process Engineering" icon={Folder}>
          <TreeNode name="Process Flow Diagrams" icon={FileText} />
          <TreeNode name="PFMEA" icon={FileText} />
          <TreeNode name="Control Plans" icon={FileText} />
        </TreeNode>

        <TreeNode name="Quality" icon={Folder}>
          <TreeNode name="Open Issues / 8D" icon={Folder} statusColor="amber" />
          <TreeNode name="Inspection Data" icon={Folder} />
          <TreeNode name="MSA Studies" icon={Folder} />
        </TreeNode>
      </div>
    </div>
  );
}
