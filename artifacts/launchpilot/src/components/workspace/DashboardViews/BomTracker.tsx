import { useGetDashboardBomStatus } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { Badge } from "@/components/ui/badge";
import { Box, Search, Filter, X } from "lucide-react";
import { useState, useMemo, useEffect } from "react";

type FilterState = {
  makeOrBuy: string;
  status: string;
  riskLevel: string;
  supplier: string;
};

const defaultFilters: FilterState = {
  makeOrBuy: "",
  status: "",
  riskLevel: "",
  supplier: "",
};

export function BomTracker() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const storeBomFilters = useWorkspaceStore(s => s.bomFilters);
  const { data, isLoading } = useGetDashboardBomStatus(programId as number, { query: { enabled: !!programId } });
  const [searchTerm, setSearchTerm] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);

  useEffect(() => {
    if (Object.keys(storeBomFilters).length > 0) {
      setFilters(prev => ({
        ...prev,
        makeOrBuy: storeBomFilters.makeOrBuy ?? prev.makeOrBuy,
        status: storeBomFilters.status ?? prev.status,
        riskLevel: storeBomFilters.riskLevel ?? prev.riskLevel,
        supplier: storeBomFilters.supplier ?? prev.supplier,
      }));
      setShowFilters(true);
    }
  }, [storeBomFilters]);

  const uniqueSuppliers = useMemo(() => {
    if (!data) return [];
    const names = new Set(data.items.map(i => i.supplierName).filter(Boolean));
    return Array.from(names).sort();
  }, [data]);

  const uniqueStatuses = useMemo(() => {
    if (!data) return [];
    const vals = new Set(data.items.map(i => i.status).filter(Boolean));
    return Array.from(vals).sort();
  }, [data]);

  const filteredItems = useMemo(() => {
    if (!data) return [];
    return data.items.filter(item => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        if (!item.partNumber.toLowerCase().includes(term) && !item.partName.toLowerCase().includes(term)) return false;
      }
      if (filters.makeOrBuy && item.makeOrBuy !== filters.makeOrBuy) return false;
      if (filters.status && item.status !== filters.status) return false;
      if (filters.riskLevel && item.riskLevel !== filters.riskLevel) return false;
      if (filters.supplier && item.supplierName !== filters.supplier) return false;
      return true;
    });
  }, [data, searchTerm, filters]);

  const hasActiveFilters = Object.values(filters).some(Boolean);

  if (isLoading) return <div className="p-8 text-slate-400">Loading BOM...</div>;
  if (!data) return <div className="p-8 text-slate-400">No BOM data.</div>;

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
        <button 
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2 border rounded-lg text-sm transition-colors ${
            showFilters || hasActiveFilters
              ? "bg-blue-600/20 border-blue-500 text-blue-400"
              : "bg-slate-800 border-slate-700 hover:bg-slate-700 text-slate-300"
          }`}
        >
          <Filter className="w-4 h-4" /> Filter
          {hasActiveFilters && <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{Object.values(filters).filter(Boolean).length}</span>}
        </button>
        {hasActiveFilters && (
          <button 
            onClick={() => setFilters(defaultFilters)}
            className="flex items-center gap-1 px-3 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
          >
            <X className="w-3 h-3" /> Clear
          </button>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-4 gap-3 mb-4 p-4 bg-slate-800/50 border border-slate-700 rounded-lg shrink-0 animate-in fade-in slide-in-from-top-2 duration-200">
          <div>
            <label className="text-xs text-slate-400 uppercase mb-1 block">Make / Buy</label>
            <select 
              value={filters.makeOrBuy} 
              onChange={e => setFilters(f => ({ ...f, makeOrBuy: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All</option>
              <option value="MAKE">MAKE</option>
              <option value="BUY">BUY</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase mb-1 block">Status</label>
            <select 
              value={filters.status} 
              onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All</option>
              {uniqueStatuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase mb-1 block">Risk Level</label>
            <select 
              value={filters.riskLevel} 
              onChange={e => setFilters(f => ({ ...f, riskLevel: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All</option>
              <option value="Green">Green</option>
              <option value="Yellow">Yellow</option>
              <option value="Red">Red</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 uppercase mb-1 block">Supplier</label>
            <select 
              value={filters.supplier} 
              onChange={e => setFilters(f => ({ ...f, supplier: e.target.value }))}
              className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-1.5 text-sm text-slate-200 focus:border-blue-500 focus:outline-none"
            >
              <option value="">All</option>
              {uniqueSuppliers.map(s => <option key={s} value={s as string}>{s}</option>)}
            </select>
          </div>
        </div>
      )}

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
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-slate-500">No items match the current filters.</td>
              </tr>
            ) : filteredItems.map(item => (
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
