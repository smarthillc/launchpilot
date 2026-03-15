import { useWorkspaceStore, type DashboardView } from "@/lib/store";
import { HealthScorecard } from "./DashboardViews/HealthScorecard";
import { BomTracker } from "./DashboardViews/BomTracker";
import { PpapMatrix } from "./DashboardViews/PpapMatrix";
import { Activity, Box, CheckSquare, Clock, AlertTriangle, Users } from "lucide-react";
import { cn } from "@/lib/utils";

const VIEWS: { id: DashboardView, label: string, icon: any }[] = [
  { id: 'program_health', label: 'Health', icon: Activity },
  { id: 'bom_tracker', label: 'BOM Tracker', icon: Box },
  { id: 'ppap_matrix', label: 'PPAP Matrix', icon: CheckSquare },
  // Stubs for remaining views to satisfy completeness conceptually, but focused on the detailed ones above
  { id: 'timing_gantt', label: 'Timing', icon: Clock },
  { id: 'open_issues', label: 'Issues', icon: AlertTriangle },
  { id: 'supplier_scorecard', label: 'Suppliers', icon: Users },
];

export function DashboardTab() {
  const { activeDashboardView, setActiveDashboardView } = useWorkspaceStore();

  return (
    <div className="h-full flex flex-col bg-slate-900 overflow-hidden relative">
      {/* Abstract Tech Background Layer */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-5">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
      </div>

      {/* Sub-navigation */}
      <div className="flex border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-4 shrink-0 z-10 pt-2">
        {VIEWS.map(view => {
          const Icon = view.icon;
          const isActive = activeDashboardView === view.id;
          return (
            <button
              key={view.id}
              onClick={() => setActiveDashboardView(view.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative outline-none",
                isActive ? "text-blue-400" : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-t-lg"
              )}
            >
              <Icon size={16} className={cn("transition-transform", isActive && "scale-110")} />
              {view.label}
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              )}
            </button>
          );
        })}
      </div>

      {/* View Content */}
      <div className="flex-1 overflow-hidden z-10">
        {activeDashboardView === 'program_health' && <HealthScorecard />}
        {activeDashboardView === 'bom_tracker' && <BomTracker />}
        {activeDashboardView === 'ppap_matrix' && <PpapMatrix />}
        
        {/* Placeholder for others */}
        {['timing_gantt', 'open_issues', 'supplier_scorecard'].includes(activeDashboardView) && (
          <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center h-full animate-in fade-in zoom-in-95">
            <Activity className="w-16 h-16 mb-4 opacity-20" />
            <h3 className="text-xl font-semibold mb-2 text-slate-300">View Under Construction</h3>
            <p className="max-w-md">The {activeDashboardView.replace('_', ' ')} view is being wired up to the API. Use Health, BOM, or PPAP views for detailed data.</p>
          </div>
        )}
      </div>
    </div>
  );
}
