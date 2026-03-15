import { useGetDashboardBomStatus } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Box, Search, Filter } from "lucide-react";
import { useState } from "react";

export function BomTracker() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data, isLoading } = useGetDashboardBomStatus(programId as number, { query: { enabled: !!programId } });
  const [searchTerm, setSearchTerm] = useState("");

  if (isLoading) return <div className="p-8 text-slate-400">Loading BOM...</div>;
  if (!data) return <div className="p-8 text-slate-400">No BOM data.</div>;

  const filteredItems = data.items.filter(item => 
    item.partNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.partName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6 shrink-0">
        <div className="flex items-center gap-3">
          <Box className="w-6 h-6 text-blue-500" />
          <h2 className="text-xl font-bold text-slate-100">BOM & Sourcing Tracker</h2>
        </div>
        
        <div className="flex gap-6 text-sm">
          <div className="flex flex-col items-end">
            <span className="text-slate-400">MAKE Parts</span>
            <span className="font-mono text-blue-400 font-bold">{data.makePartsApproved} / {data.makePartsTotal} Approved</span>
          </div>
          <div className="flex flex-col items-end border-l border-slate-700 pl-6">
            <span className="text-slate-400">BUY Parts</span>
            <span className="font-mono text-green-400 font-bold">{data.buyPartsAwarded} / {data.buyPartsTotal} Awarded</span>
          </div>
        </div>
      </div>

      <div className="flex gap-4 mb-4 shrink-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search part number or name..." 
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full bg-slate-800/50 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all text-slate-200"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-sm hover:bg-slate-700 transition-colors text-slate-300">
          <Filter className="w-4 h-4" /> Filter
        </button>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50 bg-slate-800/30">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-400 uppercase bg-slate-800/80 sticky top-0 backdrop-blur-sm z-10">
            <tr>
              <th className="px-6 py-4 font-semibold">Part Number</th>
              <th className="px-6 py-4 font-semibold">Part Name</th>
              <th className="px-6 py-4 font-semibold">Type</th>
              <th className="px-6 py-4 font-semibold">Status / Milestone</th>
              <th className="px-6 py-4 font-semibold">Supplier / Commodity</th>
              <th className="px-6 py-4 font-semibold text-right">Risk</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {filteredItems.map(item => (
              <tr key={item.id} className="hover:bg-slate-800/50 transition-colors group cursor-pointer">
                <td className="px-6 py-4 font-mono text-slate-300 font-medium group-hover:text-blue-400 transition-colors">{item.partNumber}</td>
                <td className="px-6 py-4 text-slate-200">{item.partName}</td>
                <td className="px-6 py-4">
                  <Badge variant={item.makeOrBuy === 'MAKE' ? 'secondary' : 'outline'}>{item.makeOrBuy}</Badge>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-300 font-medium">{item.status}</span>
                    {item.keyMilestone && <span className="text-xs text-slate-500 font-mono">{item.keyMilestone} {item.daysUntilDue ? `(in ${item.daysUntilDue}d)` : ''}</span>}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-slate-300">{item.supplierName || '—'}</span>
                    <span className="text-xs text-slate-500">{item.commodityGroup}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <Badge variant={
                    item.riskLevel === 'Green' ? 'success' : 
                    item.riskLevel === 'Yellow' ? 'warning' : 'destructive'
                  }>
                    {item.riskLevel}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
