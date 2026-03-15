import { useListSuppliers } from "@workspace/api-client-react";
import { Users, MapPin, Mail, Phone } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

function ScoreBar({ score, max = 100, color }: { score: number, max?: number, color: string }) {
  const pct = Math.min((score / max) * 100, 100);
  return (
    <div className="flex items-center gap-2">
      <div className="w-24 h-2 bg-slate-700 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs font-mono text-slate-300 w-8">{score}</span>
    </div>
  );
}

function getRiskBadge(rating: string | null) {
  switch (rating) {
    case "Low": return <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-400 border border-green-500/30">Low</span>;
    case "Medium": return <span className="px-2 py-0.5 rounded text-xs bg-amber-500/20 text-amber-400 border border-amber-500/30">Medium</span>;
    case "High": return <span className="px-2 py-0.5 rounded text-xs bg-red-500/20 text-red-400 border border-red-500/30">High</span>;
    default: return <span className="px-2 py-0.5 rounded text-xs bg-slate-500/20 text-slate-400">—</span>;
  }
}

export function SupplierScorecard() {
  const { data: suppliers, isLoading } = useListSuppliers();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isLoading) return <div className="p-8 text-slate-400">Loading suppliers...</div>;
  if (!suppliers || suppliers.length === 0) return <div className="p-8 text-slate-400">No suppliers found.</div>;

  const selected = suppliers.find(s => s.id === selectedId);

  return (
    <div className="p-6 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6 shrink-0">
        <Users className="w-6 h-6 text-blue-500" />
        <h2 className="text-xl font-bold text-slate-100">Supplier Scorecard</h2>
        <span className="ml-auto text-sm text-slate-400">{suppliers.length} suppliers</span>
      </div>

      <div className="flex-1 flex gap-6 overflow-hidden">
        <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50 bg-slate-800/30">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="text-xs text-slate-400 bg-slate-800/80 sticky top-0 z-10 backdrop-blur-sm">
              <tr>
                <th className="px-4 py-3">Supplier</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Quality</th>
                <th className="px-4 py-3">Delivery</th>
                <th className="px-4 py-3">Location</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {suppliers.map(supplier => (
                <tr
                  key={supplier.id}
                  className={cn(
                    "transition-colors cursor-pointer",
                    selectedId === supplier.id ? "bg-blue-500/10 border-l-2 border-blue-500" : "hover:bg-slate-800/50"
                  )}
                  onClick={() => setSelectedId(selectedId === supplier.id ? null : supplier.id)}
                >
                  <td className="px-4 py-3 font-medium text-slate-200">{supplier.name}</td>
                  <td className="px-4 py-3 font-mono text-slate-400 text-xs">{supplier.code || "—"}</td>
                  <td className="px-4 py-3">{getRiskBadge(supplier.riskRating ?? null)}</td>
                  <td className="px-4 py-3">
                    <ScoreBar score={supplier.qualityScore ?? 0} color={
                      (supplier.qualityScore ?? 0) >= 90 ? "bg-green-500" :
                      (supplier.qualityScore ?? 0) >= 80 ? "bg-amber-500" : "bg-red-500"
                    } />
                  </td>
                  <td className="px-4 py-3">
                    <ScoreBar score={supplier.deliveryScore ?? 0} color={
                      (supplier.deliveryScore ?? 0) >= 90 ? "bg-green-500" :
                      (supplier.deliveryScore ?? 0) >= 80 ? "bg-amber-500" : "bg-red-500"
                    } />
                  </td>
                  <td className="px-4 py-3 text-slate-400 text-xs">{supplier.location || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selected && (
          <div className="w-72 shrink-0 rounded-xl border border-slate-700/50 bg-slate-800/50 p-5 overflow-auto animate-in slide-in-from-right-4 duration-300">
            <h3 className="text-lg font-bold text-slate-100 mb-1">{selected.name}</h3>
            <p className="text-xs font-mono text-slate-500 mb-4">{selected.code}</p>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-slate-400">
                <MapPin size={14} /> <span>{selected.location || "—"}</span>
              </div>
              {selected.contactName && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Users size={14} /> <span>{selected.contactName}</span>
                </div>
              )}
              {selected.contactEmail && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Mail size={14} /> <span className="text-xs">{selected.contactEmail}</span>
                </div>
              )}
              {selected.contactPhone && (
                <div className="flex items-center gap-2 text-slate-400">
                  <Phone size={14} /> <span className="text-xs">{selected.contactPhone}</span>
                </div>
              )}

              <div className="pt-3 border-t border-slate-700 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Risk</span>
                  {getRiskBadge(selected.riskRating ?? null)}
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Quality</span>
                  <span className={cn("font-bold font-mono", (selected.qualityScore ?? 0) >= 90 ? "text-green-400" : "text-amber-400")}>{selected.qualityScore ?? "—"}/100</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Delivery</span>
                  <span className={cn("font-bold font-mono", (selected.deliveryScore ?? 0) >= 90 ? "text-green-400" : "text-amber-400")}>{selected.deliveryScore ?? "—"}/100</span>
                </div>
              </div>

              {selected.commodities && (selected.commodities as string[]).length > 0 && (
                <div className="pt-3 border-t border-slate-700">
                  <span className="text-slate-500 text-xs block mb-2">Commodities</span>
                  <div className="flex flex-wrap gap-1">
                    {(selected.commodities as string[]).map((c, i) => (
                      <span key={i} className="px-2 py-0.5 rounded text-xs bg-slate-700 text-slate-300">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
