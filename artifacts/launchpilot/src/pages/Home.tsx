import { useListPrograms } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { useLocation } from "wouter";
import { Rocket, Factory, MapPin, Calendar, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export default function Home() {
  const { data: programs, isLoading } = useListPrograms();
  const setSelectedProgramId = useWorkspaceStore(s => s.setSelectedProgramId);
  const [, setLocation] = useLocation();

  const handleSelect = (id: number) => {
    setSelectedProgramId(id);
    setLocation("/workspace");
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Graphic */}
      <img 
        src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
        alt="Technical abstract background" 
        className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none mix-blend-screen"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent pointer-events-none"></div>

      <div className="z-10 text-center mb-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 shadow-[0_0_40px_rgba(37,99,235,0.4)] mb-6 border border-blue-400/30">
          <Rocket className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">LaunchPilot</h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto font-light">
          Automotive APQP and launch management platform. Select a program to enter the mission control workspace.
        </p>
      </div>

      <div className="z-10 w-full max-w-5xl">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-widest mb-6 text-center">Active Programs</h2>
        
        {isLoading ? (
          <div className="flex justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs?.map((p, idx) => (
              <Card 
                key={p.id} 
                className="group cursor-pointer hover:border-blue-500/50 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] transition-all duration-300 animate-in fade-in zoom-in-95"
                style={{ animationDelay: `${idx * 100}ms`, animationFillMode: 'both' }}
                onClick={() => handleSelect(p.id)}
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors">{p.name}</h3>
                    <div className={`w-3 h-3 rounded-full mt-1.5 ${
                      p.status === 'Green' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' :
                      p.status === 'Yellow' ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.6)]' :
                      'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]'
                    }`} />
                  </div>
                  
                  <div className="space-y-3 mb-6">
                    <div className="flex items-center text-sm text-slate-400">
                      <Factory className="w-4 h-4 mr-3 opacity-50" />
                      <span className="font-medium text-slate-300">{p.customerOem}</span>
                    </div>
                    <div className="flex items-center text-sm text-slate-400">
                      <MapPin className="w-4 h-4 mr-3 opacity-50" />
                      {p.plantLocation}
                    </div>
                    <div className="flex items-center text-sm text-slate-400">
                      <Calendar className="w-4 h-4 mr-3 opacity-50" />
                      SOP: {p.sopDate ? format(new Date(p.sopDate), 'MMM d, yyyy') : '--'}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-700/50">
                    <div className="text-xs font-mono bg-slate-800 text-slate-300 px-2 py-1 rounded border border-slate-700">
                      PHASE {p.currentPhase}
                    </div>
                    <div className="flex items-center text-sm text-blue-500 font-medium group-hover:translate-x-1 transition-transform">
                      Enter Workspace <ArrowRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
