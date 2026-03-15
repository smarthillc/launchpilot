import { useGetDashboardTiming } from "@workspace/api-client-react";
import type { Milestone, Tooling, TimingDataToolingTimelinesItem } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Clock, CheckCircle, AlertTriangle, Circle } from "lucide-react";
import { differenceInWeeks, parseISO, format } from "date-fns";

function getStatusIcon(status: string) {
  switch (status) {
    case "Complete": return <CheckCircle size={14} className="text-green-400" />;
    case "Late": return <AlertTriangle size={14} className="text-red-400" />;
    case "At Risk": return <AlertTriangle size={14} className="text-amber-400" />;
    default: return <Circle size={14} className="text-slate-500" />;
  }
}

function getBarColor(status: string) {
  switch (status) {
    case "Complete": return "bg-green-500/80";
    case "Late": return "bg-red-500/80";
    case "At Risk": return "bg-amber-500/80";
    default: return "bg-blue-500/50";
  }
}

export function TimingGantt() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data, isLoading } = useGetDashboardTiming(programId as number, { query: { enabled: !!programId } });

  if (isLoading) return <div className="p-8 text-slate-400">Loading timing data...</div>;
  if (!data) return <div className="p-8 text-slate-400">No timing data.</div>;

  const sopDate = parseISO(data.sopDate);
  const now = new Date();
  const weeksToSop = differenceInWeeks(sopDate, now);

  const allDates = data.milestones
    .filter((m: Milestone) => m.plannedDate)
    .map((m: Milestone) => parseISO(m.plannedDate!));
  const minDate = allDates.length > 0 ? new Date(Math.min(...allDates.map((d: Date) => d.getTime()))) : now;
  const totalSpan = Math.max(differenceInWeeks(sopDate, minDate), 1);

  return (
    <div className="p-6 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6 shrink-0">
        <Clock className="w-6 h-6 text-blue-500" />
        <h2 className="text-xl font-bold text-slate-100">Program Timing</h2>
        <div className="ml-auto flex items-center gap-2 text-sm">
          <span className="text-slate-400">SOP:</span>
          <span className="text-blue-400 font-mono font-bold">{format(sopDate, "MMM dd, yyyy")}</span>
          <span className="text-slate-500">|</span>
          <span className="text-amber-400 font-bold">{weeksToSop} weeks remaining</span>
        </div>
      </div>

      <div className="flex-1 overflow-auto">
        <div className="relative">
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-800 text-xs text-slate-500 font-mono">
            <div className="w-56 shrink-0">Milestone</div>
            <div className="flex-1 flex justify-between">
              {Array.from({ length: Math.min(Math.ceil(totalSpan / 13) + 1, 8) }, (_, i) => {
                const date = new Date(minDate);
                date.setDate(date.getDate() + i * 13 * 7);
                return <span key={i}>{format(date, "MMM yy")}</span>;
              })}
            </div>
          </div>

          {data.milestones.map((milestone: Milestone, idx: number) => {
            const planned = milestone.plannedDate ? parseISO(milestone.plannedDate) : null;
            const actual = milestone.actualDate ? parseISO(milestone.actualDate) : null;
            const leftPercent = planned ? (differenceInWeeks(planned, minDate) / totalSpan) * 100 : 0;
            const barWidth = actual
              ? Math.abs(differenceInWeeks(actual, planned!) / totalSpan) * 100
              : Math.max(2, 3);

            return (
              <div key={idx} className="flex items-center gap-2 py-2 hover:bg-slate-800/30 transition-colors rounded group">
                <div className="w-56 shrink-0 flex items-center gap-2 text-sm">
                  {getStatusIcon(milestone.status)}
                  <span className="text-slate-300 group-hover:text-slate-100 truncate">{milestone.name}</span>
                </div>
                <div className="flex-1 relative h-6">
                  <div
                    className={`absolute top-1 h-4 rounded-full ${getBarColor(milestone.status)} min-w-[12px] transition-all`}
                    style={{ left: `${Math.max(0, Math.min(leftPercent, 97))}%`, width: `${barWidth}%` }}
                  />
                  {planned && (
                    <div
                      className="absolute top-0 h-6 border-l-2 border-dashed border-slate-600"
                      style={{ left: `${Math.max(0, Math.min(leftPercent, 99))}%` }}
                    />
                  )}
                  {actual && (
                    <div
                      className="absolute top-1 w-3 h-3 rounded-full bg-green-400 border-2 border-slate-900 z-10"
                      style={{ left: `${Math.max(0, Math.min((differenceInWeeks(actual, minDate) / totalSpan) * 100, 99))}%` }}
                    />
                  )}
                </div>
                <div className="w-24 shrink-0 text-right text-xs text-slate-500 font-mono">
                  {planned ? format(planned, "MM/dd/yy") : "TBD"}
                </div>
              </div>
            );
          })}

          <div className="mt-6 pt-4 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-400 mb-3">Tooling Timelines</h3>
            {data.toolingTimelines?.map((tl: TimingDataToolingTimelinesItem, idx: number) => (
              <div key={idx} className="flex items-center gap-2 py-1.5 text-sm">
                <span className="w-56 shrink-0 text-slate-400 font-mono text-xs truncate">{tl.partNumber} - {tl.partName}</span>
                <div className="flex-1 flex items-center gap-2">
                  {tl.tooling?.map((tool: Tooling, tIdx: number) => (
                    <span key={tIdx} className={`px-2 py-0.5 rounded text-xs font-medium ${
                      tool.overallStatus === "Complete" ? "bg-green-500/20 text-green-400" :
                      tool.overallStatus === "Behind" ? "bg-red-500/20 text-red-400" :
                      tool.overallStatus === "At Risk" ? "bg-amber-500/20 text-amber-400" :
                      "bg-blue-500/20 text-blue-400"
                    }`}>
                      {tool.toolType} - {tool.overallStatus}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
