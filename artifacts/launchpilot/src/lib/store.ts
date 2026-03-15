import { create } from 'zustand';

export type WorkspaceTab = 'navigator' | 'dashboard' | 'process_flow';
export type DashboardView = 'program_health' | 'bom_tracker' | 'ppap_matrix' | 'timing_gantt' | 'open_issues' | 'supplier_scorecard';

interface WorkspaceState {
  activeTab: WorkspaceTab;
  activeDashboardView: DashboardView;
  selectedProgramId: number | null;
  selectedNodeId: string | null;
  navigatorPath: string;
  bomFilters: Record<string, string>;
  
  // Actions
  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveDashboardView: (view: DashboardView) => void;
  setSelectedProgramId: (id: number | null) => void;
  setSelectedNodeId: (id: string | null) => void;
  setNavigatorPath: (path: string) => void;
  setBomFilters: (filters: Record<string, string>) => void;
  
  // Chat Command Processor
  executeWorkspaceAction: (action: any) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  activeTab: 'dashboard',
  activeDashboardView: 'program_health',
  selectedProgramId: null,
  selectedNodeId: null,
  navigatorPath: '/',
  bomFilters: {},

  setActiveTab: (tab) => set({ activeTab: tab }),
  setActiveDashboardView: (view) => set({ activeDashboardView: view, activeTab: 'dashboard' }),
  setSelectedProgramId: (id) => set({ selectedProgramId: id }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  setNavigatorPath: (path) => set({ navigatorPath: path, activeTab: 'navigator' }),
  setBomFilters: (filters) => set({ bomFilters: filters }),

  executeWorkspaceAction: (action) => {
    try {
      console.log("Executing workspace action:", action);
      if (!action || typeof action !== 'object') return;

      if (action.program_id) {
        set({ selectedProgramId: Number(action.program_id) });
      }

      switch (action.type) {
        case 'navigate':
          if (action.path) {
            set({ activeTab: 'navigator', navigatorPath: action.path });
          }
          break;
        case 'dashboard':
          if (action.view) {
            set({ 
              activeTab: 'dashboard', 
              activeDashboardView: action.view as DashboardView 
            });
          }
          if (action.filters && typeof action.filters === 'object') {
            set({ bomFilters: action.filters });
          }
          break;
        case 'process_flow':
          set({ activeTab: 'process_flow' });
          if (action.node_id) {
            set({ selectedNodeId: String(action.node_id) });
          }
          break;
        case 'detail':
          // Open detail panel (implemented in specific views)
          break;
      }
    } catch (err) {
      console.error("Failed to execute workspace action:", err);
    }
  }
}));
