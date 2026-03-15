import { useGetProgram } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Activity, Calendar } from "lucide-react";
import { format, differenceInWeeks } from "date-fns";

export function StatusBar() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data: program } = useGetProgram(programId as number, { query: { enabled: !!programId } });

  if (!program) {
    return (
      <footer className="h-8 border-t border-slate-800 bg-slate-950 flex items-center px-4 text-xs font-mono text-slate-500 shrink-0">
        System Ready.
      </footer>
    );
  }

  const weeksToSop = program.sopDate ? differenceInWeeks(new Date(program.sopDate), new Date()) : null;

  return (
    <footer className="h-8 border-t border-slate-800 bg-slate-950 flex items-center justify-between px-4 text-xs font-mono text-slate-400 shrink-0 z-30 relative shadow-[0_-5px_15px_rgba(0,0,0,0.2)]">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${
            program.status === 'Green' ? 'bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]' :
            program.status === 'Yellow' ? 'bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]' :
            'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]'
          }`}></div>
          <span className="text-slate-300 font-bold">{program.name}</span>
        </div>
        <div className="flex items-center gap-2 border-l border-slate-800 pl-6">
          <Activity size={12} className="text-blue-500" />
          <span>APQP Phase: <span className="text-slate-200">{program.currentPhase}</span></span>
        </div>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 border-r border-slate-800 pr-6">
          <Calendar size={12} className="text-blue-500" />
          <span>SOP: <span className="text-slate-200">{program.sopDate ? format(new Date(program.sopDate), 'MMM d, yyyy') : '--'}</span></span>
        </div>
        <div>
          <span className="text-slate-200 font-bold">{weeksToSop !== null ? weeksToSop : '--'}</span> weeks remaining
        </div>
      </div>
    </footer>
  );
}
