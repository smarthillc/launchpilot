import { useGetDashboardPpapMatrix } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { CheckSquare } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const ELEMENTS = [
  { id: "designRecords", label: "1. Design Records", short: "DR" },
  { id: "authEngChange", label: "2. Eng Change", short: "EC" },
  { id: "customerEngApproval", label: "3. Eng Approval", short: "EA" },
  { id: "dfmea", label: "4. DFMEA", short: "DF" },
  { id: "processFlow", label: "5. Process Flow", short: "PF" },
  { id: "pfmea", label: "6. PFMEA", short: "PM" },
  { id: "controlPlan", label: "7. Control Plan", short: "CP" },
  { id: "msa", label: "8. MSA", short: "MS" },
  { id: "dimensionalResults", label: "9. Dimensional", short: "DI" },
  { id: "materialTestResults", label: "10. Mat/Perf", short: "MP" },
  { id: "initialProcessStudies", label: "11. Process", short: "IP" },
  { id: "qualifiedLab", label: "12. Qual Lab", short: "QL" },
  { id: "aar", label: "13. AAR", short: "AA" },
  { id: "sampleParts", label: "14. Samples", short: "SP" },
  { id: "masterSample", label: "15. Master", short: "MA" },
  { id: "checkingAids", label: "16. Check Aids", short: "CA" },
  { id: "customerSpecific", label: "17. Cust Spec", short: "CS" },
  { id: "psw", label: "18. PSW", short: "PSW" }
];

function StatusDot({ status, label }: { status: string, label: string }) {
  const getStyle = () => {
    switch (status) {
      case 'APPROVED': return 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]';
      case 'SUBMITTED': return 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]';
      case 'COMPLETE': return 'bg-emerald-400 border-2 border-emerald-600';
      case 'IN_PROGRESS': return 'bg-amber-400';
      case 'REJECTED': return 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]';
      case 'NA': return 'bg-slate-600';
      default: return 'bg-transparent border border-slate-600'; // NOT_STARTED
    }
  };

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div className="w-full h-full flex items-center justify-center p-1 cursor-pointer hover:bg-slate-700/50 transition-colors">
          <div className={`w-3 h-3 rounded-full ${getStyle()}`} />
        </div>
      </TooltipTrigger>
      <TooltipContent className="bg-slate-800 border-slate-700 text-slate-200">
        <p className="font-semibold">{label}</p>
        <p className="text-xs text-slate-400 mt-1 uppercase tracking-wider">{status}</p>
      </TooltipContent>
    </Tooltip>
  );
}

export function PpapMatrix() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data, isLoading } = useGetDashboardPpapMatrix(programId as number, { query: { enabled: !!programId } });

  if (isLoading) return <div className="p-8 text-slate-400">Loading PPAP data...</div>;
  if (!data) return <div className="p-8 text-slate-400">No PPAP data.</div>;

  return (
    <div className="p-6 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6 shrink-0">
        <CheckSquare className="w-6 h-6 text-blue-500" />
        <h2 className="text-xl font-bold text-slate-100">PPAP Matrix</h2>
        
        {/* Legend */}
        <div className="ml-auto flex items-center gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full border border-slate-600" /> Not Started</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-amber-400" /> In Progress</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500" /> Submitted</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]" /> Approved</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]" /> Rejected</div>
          <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-600" /> N/A</div>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50 bg-slate-800/30">
        <div className="min-w-max">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-400 bg-slate-800/80 sticky top-0 z-10 backdrop-blur-sm shadow-sm">
              <tr>
                <th className="px-4 py-3 font-semibold w-64 border-b border-r border-slate-700/50 bg-slate-800/90 left-0 sticky z-20">Part</th>
                {ELEMENTS.map(el => (
                  <th key={el.id} className="px-2 py-3 font-mono font-medium text-center border-b border-slate-700/50 w-12" title={el.label}>
                    {el.short}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {data.parts.map(part => (
                <tr key={part.bomItemId} className="hover:bg-slate-800/50 transition-colors">
                  <td className="px-4 py-2 border-r border-slate-700/50 bg-slate-900/50 left-0 sticky z-10 group cursor-pointer">
                    <div className="flex flex-col">
                      <span className="font-mono text-slate-300 font-medium group-hover:text-blue-400 transition-colors">{part.partNumber}</span>
                      <span className="text-xs text-slate-500 truncate w-56">{part.partName}</span>
                    </div>
                  </td>
                  {ELEMENTS.map(el => (
                    <td key={el.id} className="p-0 text-center border-l border-slate-800/30">
                      <StatusDot status={(part.elements as Record<string, string>)[el.id] || 'NOT_STARTED'} label={el.label} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
