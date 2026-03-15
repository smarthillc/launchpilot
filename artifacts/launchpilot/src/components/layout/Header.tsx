import { useListPrograms } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Rocket, ChevronDown, Search, Bell, Settings } from "lucide-react";
import { useEffect } from "react";

export function Header() {
  const { data: programs, isLoading } = useListPrograms();
  const { selectedProgramId, setSelectedProgramId } = useWorkspaceStore();

  // Auto-select first program if none selected
  useEffect(() => {
    if (programs && programs.length > 0 && !selectedProgramId) {
      setSelectedProgramId(programs[0].id);
    }
  }, [programs, selectedProgramId, setSelectedProgramId]);

  const selectedProgram = programs?.find(p => p.id === selectedProgramId);

  return (
    <header className="h-14 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-4 shrink-0 shadow-md relative z-30">
      <div className="flex items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-2 text-blue-500">
          <Rocket className="w-6 h-6" />
          <span className="font-bold text-lg tracking-tight text-white">LaunchPilot</span>
        </div>

        {/* Program Selector */}
        <div className="h-8 w-[1px] bg-slate-800 mx-2"></div>
        <div className="relative group">
          <button className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg border border-slate-700">
            <span className="font-medium text-sm">
              {isLoading ? 'Loading programs...' : selectedProgram?.name || 'Select Program'}
            </span>
            <ChevronDown className="w-4 h-4 opacity-50" />
          </button>
          
          {/* Simple Dropdown implementation */}
          <div className="absolute top-full left-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all origin-top-left z-50">
            <div className="p-2">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-2">Active Programs</div>
              {programs?.map(p => (
                <button
                  key={p.id}
                  onClick={() => { setSelectedProgramId(p.id); (document.activeElement as HTMLElement)?.blur(); }}
                  className={`w-full text-left px-3 py-2 text-sm rounded-lg transition-colors flex items-center justify-between ${p.id === selectedProgramId ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
                >
                  {p.name}
                  {p.status === 'Green' && <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_5px_rgba(34,197,94,0.5)]"></div>}
                  {p.status === 'Yellow' && <div className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]"></div>}
                  {p.status === 'Red' && <div className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.5)]"></div>}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Global Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input 
            type="text" 
            placeholder="Search parts, issues..." 
            className="bg-slate-950 border border-slate-800 rounded-full py-1.5 pl-9 pr-4 text-sm w-64 focus:outline-none focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/50 text-slate-300 placeholder:text-slate-600 transition-all"
          />
        </div>

        <button className="text-slate-400 hover:text-white transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-slate-900"></span>
        </button>
        <button className="text-slate-400 hover:text-white transition-colors">
          <Settings className="w-5 h-5" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border-2 border-slate-800 flex items-center justify-center text-xs font-bold text-white shadow-sm cursor-pointer hover:scale-105 transition-transform">
          JS
        </div>
      </div>
    </header>
  );
}
