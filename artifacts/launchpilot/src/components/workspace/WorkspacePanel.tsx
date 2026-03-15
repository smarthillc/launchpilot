import { useWorkspaceStore } from "@/lib/store";
import { NavigatorTab } from "./NavigatorTab";
import { DashboardTab } from "./DashboardTab";
import { ProcessFlowTab } from "./ProcessFlowTab";
import { FolderTree, LayoutDashboard, GitMerge } from "lucide-react";
import { cn } from "@/lib/utils";

export function WorkspacePanel() {
  const { activeTab, setActiveTab } = useWorkspaceStore();

  return (
    <div className="flex-1 flex flex-col bg-slate-900 overflow-hidden relative">
      {/* Top Tab Bar */}
      <div className="h-14 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex items-center px-2 gap-1 shrink-0 z-20 shadow-sm shadow-black/20">
        <button
          onClick={() => setActiveTab('navigator')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all outline-none",
            activeTab === 'navigator' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          )}
        >
          <FolderTree size={16} /> Navigator
        </button>
        <button
          onClick={() => setActiveTab('dashboard')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all outline-none",
            activeTab === 'dashboard' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          )}
        >
          <LayoutDashboard size={16} /> Dashboards
        </button>
        <button
          onClick={() => setActiveTab('process_flow')}
          className={cn(
            "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all outline-none",
            activeTab === 'process_flow' ? "bg-blue-600 text-white shadow-lg shadow-blue-900/50" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          )}
        >
          <GitMerge size={16} /> Process Flow
        </button>
      </div>

      {/* Workspace Content */}
      <div className="flex-1 overflow-hidden relative">
        {activeTab === 'navigator' && <NavigatorTab />}
        {activeTab === 'dashboard' && <DashboardTab />}
        {activeTab === 'process_flow' && <ProcessFlowTab />}
      </div>
    </div>
  );
}
