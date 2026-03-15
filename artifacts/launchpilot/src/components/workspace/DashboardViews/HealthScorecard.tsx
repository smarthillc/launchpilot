import { useGetDashboardHealth } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWorkspaceStore } from "@/lib/store";
import { Activity, Clock, Box, PenTool, CheckSquare, AlertTriangle, Settings2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function HealthScorecard() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data, isLoading } = useGetDashboardHealth(programId as number, { query: { enabled: !!programId } });

  if (isLoading) return <div className="p-8 text-slate-400">Loading metrics...</div>;
  if (!data) return <div className="p-8 text-slate-400">No data available.</div>;

  const cards = [
    { title: "Timing", key: "timing", icon: Clock, data: data.timing },
    { title: "BOM & Sourcing", key: "bomSourcing", icon: Box, data: data.bomSourcing },
    { title: "Tooling", key: "tooling", icon: PenTool, data: data.tooling },
    { title: "PPAP Readiness", key: "ppap", icon: CheckSquare, data: data.ppap },
    { title: "Open Issues", key: "openIssues", icon: AlertTriangle, data: data.openIssues },
    { title: "Process Readiness", key: "processReadiness", icon: Settings2, data: data.processReadiness },
  ];

  return (
    <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <Activity className="w-6 h-6 text-blue-500" />
        <h2 className="text-xl font-bold text-slate-100">Program Health Scorecard</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((c) => {
          const statusColor = 
            c.data.status === 'Green' ? 'bg-green-500/10 text-green-400 border-green-500/30 shadow-[inset_0_0_20px_rgba(34,197,94,0.05)]' :
            c.data.status === 'Yellow' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]' :
            'bg-red-500/10 text-red-400 border-red-500/30 shadow-[inset_0_0_20px_rgba(239,68,68,0.05)]';

          const StatusIcon = c.icon;

          return (
            <Card key={c.key} className={cn("transition-all hover:scale-[1.02] cursor-pointer", statusColor)}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium uppercase tracking-wider opacity-80">
                  {c.title}
                </CardTitle>
                <StatusIcon className="h-4 w-4 opacity-70" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold font-mono text-slate-100">{c.data.metric}</div>
                <p className="text-xs mt-2 opacity-80 font-medium">
                  {c.data.actionItems} action items requiring attention
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
