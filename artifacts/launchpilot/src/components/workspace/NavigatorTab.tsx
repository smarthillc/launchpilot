import { useGetProgram, useListBomItems } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Folder, FolderOpen, FileText, Settings, Truck, FileCheck, ChevronRight, ChevronDown } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Simple recursive tree node component
function TreeNode({ name, icon: Icon, children, isDefaultOpen = false, statusColor }: any) {
  const [isOpen, setIsOpen] = useState(isDefaultOpen);
  
  return (
    <div className="select-none">
      <div 
        className="flex items-center gap-2 py-1.5 px-2 hover:bg-slate-800/50 rounded cursor-pointer text-sm text-slate-300 transition-colors group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="w-4 flex justify-center text-slate-500">
          {children ? (isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />) : null}
        </span>
        <Icon size={16} className={cn("text-slate-400 group-hover:text-blue-400 transition-colors", isOpen && "text-blue-400")} />
        <span className="truncate">{name}</span>
        {statusColor && (
          <span className={cn("w-2 h-2 rounded-full ml-auto", `bg-${statusColor}-500 shadow-[0_0_5px_currentColor]`)} />
        )}
      </div>
      {isOpen && children && (
        <div className="ml-5 pl-2 border-l border-slate-700/50 mt-1 space-y-1">
          {children}
        </div>
      )}
    </div>
  );
}

export function NavigatorTab() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data: program, isLoading: progLoading } = useGetProgram(programId as number, { query: { enabled: !!programId } });
  const { data: bomItems, isLoading: bomLoading } = useListBomItems(programId as number, undefined, { query: { enabled: !!programId } });

  if (!programId) return <div className="p-8 text-slate-500 text-center">Select a program</div>;
  if (progLoading || bomLoading) return <div className="p-8 text-slate-500">Loading structure...</div>;

  const makeParts = bomItems?.filter(i => i.makeOrBuy === 'MAKE') || [];
  const buyParts = bomItems?.filter(i => i.makeOrBuy === 'BUY') || [];

  return (
    <div className="h-full overflow-y-auto p-4 bg-slate-900/50">
      <div className="mb-4 pb-2 border-b border-slate-800">
        <h3 className="font-semibold text-slate-200">{program?.name || "Program Workspace"}</h3>
        <p className="text-xs text-slate-500">Project Directory</p>
      </div>

      <div className="space-y-1 font-mono">
        <TreeNode name="Program Management" icon={FolderOpen} isDefaultOpen>
          <TreeNode name="Master Timing Chart.pdf" icon={FileText} />
          <TreeNode name="Team Contacts.xlsx" icon={FileText} />
          <TreeNode name="Meeting Minutes" icon={Folder} />
        </TreeNode>

        <TreeNode name="BOM" icon={FolderOpen} isDefaultOpen>
          <TreeNode name="MAKE Parts" icon={FolderOpen} isDefaultOpen>
            {makeParts.map(part => (
              <TreeNode key={part.id} name={`${part.partNumber} - ${part.partName}`} icon={Settings} statusColor={part.status === 'Active' ? 'green' : 'amber'}>
                <TreeNode name="Tooling" icon={Folder}>
                  <TreeNode name="Tool Design.pdf" icon={FileText} />
                  <TreeNode name="T1 Report.pdf" icon={FileText} statusColor="red" />
                </TreeNode>
                <TreeNode name="PPAP" icon={Folder}>
                  <TreeNode name="Element 1 - Design.pdf" icon={FileCheck} />
                  <TreeNode name="PSW.pdf" icon={FileCheck} />
                </TreeNode>
              </TreeNode>
            ))}
          </TreeNode>

          <TreeNode name="BUY Parts" icon={FolderOpen} isDefaultOpen>
             {buyParts.map(part => (
              <TreeNode key={part.id} name={`${part.partNumber} - ${part.partName}`} icon={Truck} statusColor="green">
                <TreeNode name="Sourcing" icon={Folder}>
                  <TreeNode name="RFQ Package.pdf" icon={FileText} />
                  <TreeNode name="Supplier Quotes.xlsx" icon={FileText} />
                  <TreeNode name="PO-12345.pdf" icon={FileText} statusColor="green" />
                </TreeNode>
                <TreeNode name="PPAP" icon={Folder}>
                  <TreeNode name="PSW.pdf" icon={FileCheck} />
                </TreeNode>
              </TreeNode>
            ))}
          </TreeNode>
        </TreeNode>

        <TreeNode name="Process Engineering" icon={Folder}>
          <TreeNode name="Process Flow Diagram.pdf" icon={FileText} />
          <TreeNode name="PFMEA.xlsx" icon={FileText} />
          <TreeNode name="Control Plan.xlsx" icon={FileText} />
        </TreeNode>

        <TreeNode name="Quality" icon={Folder}>
          <TreeNode name="Open Issues / 8D" icon={Folder} statusColor="amber" />
          <TreeNode name="Inspection Data" icon={Folder} />
        </TreeNode>
      </div>
    </div>
  );
}
