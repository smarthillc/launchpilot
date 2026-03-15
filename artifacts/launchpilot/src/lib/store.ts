import { create } from 'zustand';

export type WorkspaceTab = 'navigator' | 'dashboard' | 'process_flow';
export type DashboardView = 'program_health' | 'bom_tracker' | 'ppap_matrix' | 'timing_gantt' | 'open_issues' | 'supplier_scorecard';

export type ProcessNodeType = 'OPERATION' | 'INSPECTION' | 'TRANSPORT' | 'STORAGE' | 'DELAY' | 'REWORK' | 'DECISION' | 'RECEIVE' | 'SHIP';

export interface ProcessFlowAction {
  operation: 'add_node' | 'remove_node' | 'connect' | 'highlight';
  node_id?: string;
  node_type?: ProcessNodeType;
  label?: string;
  source?: string;
  target?: string;
  position?: { x: number; y: number };
}

export interface WorkspaceAction {
  type: 'navigate' | 'dashboard' | 'process_flow' | 'detail';
  program_id?: number;
  path?: string;
  view?: DashboardView;
  filters?: Record<string, string>;
  node_id?: string;
  graph_action?: ProcessFlowAction;
}

interface WorkspaceState {
  activeTab: WorkspaceTab;
  activeDashboardView: DashboardView;
  selectedProgramId: number | null;
  selectedNodeId: string | null;
  navigatorPath: string;
  bomFilters: Record<string, string>;
  pendingGraphAction: ProcessFlowAction | null;

  setActiveTab: (tab: WorkspaceTab) => void;
  setActiveDashboardView: (view: DashboardView) => void;
  setSelectedProgramId: (id: number | null) => void;
  setSelectedNodeId: (id: string | null) => void;
  setNavigatorPath: (path: string) => void;
  setBomFilters: (filters: Record<string, string>) => void;
  clearPendingGraphAction: () => void;

  executeWorkspaceAction: (action: WorkspaceAction) => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  activeTab: 'dashboard',
  activeDashboardView: 'program_health',
  selectedProgramId: null,
  selectedNodeId: null,
  navigatorPath: '/',
  bomFilters: {},
  pendingGraphAction: null,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setActiveDashboardView: (view) => set({ activeDashboardView: view, activeTab: 'dashboard' }),
  setSelectedProgramId: (id) => set({ selectedProgramId: id }),
  setSelectedNodeId: (id) => set({ selectedNodeId: id }),
  setNavigatorPath: (path) => set({ navigatorPath: path, activeTab: 'navigator' }),
  setBomFilters: (filters) => set({ bomFilters: filters }),
  clearPendingGraphAction: () => set({ pendingGraphAction: null }),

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
              activeDashboardView: action.view,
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
          if (action.graph_action) {
            set({ pendingGraphAction: action.graph_action });
          }
          break;
        case 'detail':
          break;
      }
    } catch (err) {
      console.error("Failed to execute workspace action:", err);
    }
  }
}));
