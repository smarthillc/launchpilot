import { useListIssues } from "@workspace/api-client-react";
import { useWorkspaceStore } from "@/lib/store";
import { AlertTriangle, AlertCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useState, useMemo, Fragment } from "react";

type SortKey = "severity" | "status" | "title" | "owner" | "dueDate";

const severityOrder: Record<string, number> = { Critical: 0, Major: 1, Minor: 2 };
const statusOrder: Record<string, number> = { Open: 0, "In Progress": 1, Closed: 2 };

function getSeverityBadge(severity: string) {
  switch (severity) {
    case "Critical": return <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-500/20 text-red-400 border border-red-500/30">Critical</span>;
    case "Major": return <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">Major</span>;
    default: return <span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-500/20 text-slate-400 border border-slate-500/30">Minor</span>;
  }
}

function getStatusBadge(status: string) {
  switch (status) {
    case "Open": return <span className="px-2 py-0.5 rounded text-xs bg-blue-500/20 text-blue-400">Open</span>;
    case "In Progress": return <span className="px-2 py-0.5 rounded text-xs bg-amber-500/20 text-amber-400">In Progress</span>;
    case "Closed": return <span className="px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-400">Closed</span>;
    default: return <span className="px-2 py-0.5 rounded text-xs bg-slate-500/20 text-slate-400">{status}</span>;
  }
}

export function OpenIssues() {
  const programId = useWorkspaceStore(s => s.selectedProgramId);
  const { data: issues, isLoading } = useListIssues(programId as number, { query: { enabled: !!programId } });
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [sortAsc, setSortAsc] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const sorted = useMemo(() => {
    if (!issues) return [];
    return [...issues].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "severity") cmp = (severityOrder[a.severity] ?? 9) - (severityOrder[b.severity] ?? 9);
      else if (sortKey === "status") cmp = (statusOrder[a.status] ?? 9) - (statusOrder[b.status] ?? 9);
      else if (sortKey === "title") cmp = a.title.localeCompare(b.title);
      else if (sortKey === "owner") cmp = (a.owner || "").localeCompare(b.owner || "");
      else if (sortKey === "dueDate") cmp = (a.dueDate || "").localeCompare(b.dueDate || "");
      return sortAsc ? cmp : -cmp;
    });
  }, [issues, sortKey, sortAsc]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  if (isLoading) return <div className="p-8 text-slate-400">Loading issues...</div>;
  if (!issues) return <div className="p-8 text-slate-400">No issues data.</div>;

  const openCount = issues.filter(i => i.status !== "Closed").length;
  const critCount = issues.filter(i => i.severity === "Critical" && i.status !== "Closed").length;

  const SortIcon = ({ col }: { col: SortKey }) => {
    if (sortKey !== col) return null;
    return sortAsc ? <ChevronUp size={14} /> : <ChevronDown size={14} />;
  };

  return (
    <div className="p-6 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-slate-800 pb-4 mb-6 shrink-0">
        <AlertTriangle className="w-6 h-6 text-amber-500" />
        <h2 className="text-xl font-bold text-slate-100">Open Issues</h2>
        <div className="ml-auto flex items-center gap-4 text-sm">
          <span className="text-slate-400">{openCount} open</span>
          {critCount > 0 && <span className="text-red-400 font-bold">{critCount} critical</span>}
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-xl border border-slate-700/50 bg-slate-800/30">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="text-xs text-slate-400 bg-slate-800/80 sticky top-0 z-10 backdrop-blur-sm">
            <tr>
              <th className="px-4 py-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort("severity")}>
                <span className="flex items-center gap-1">Severity <SortIcon col="severity" /></span>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort("title")}>
                <span className="flex items-center gap-1">Title <SortIcon col="title" /></span>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort("status")}>
                <span className="flex items-center gap-1">Status <SortIcon col="status" /></span>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort("owner")}>
                <span className="flex items-center gap-1">Owner <SortIcon col="owner" /></span>
              </th>
              <th className="px-4 py-3 cursor-pointer hover:text-slate-200" onClick={() => handleSort("dueDate")}>
                <span className="flex items-center gap-1">Due Date <SortIcon col="dueDate" /></span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700/50">
            {sorted.map(issue => (
              <Fragment key={issue.id}>
                <tr
                  className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => setExpandedId(expandedId === issue.id ? null : issue.id)}
                >
                  <td className="px-4 py-3">{getSeverityBadge(issue.severity)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {issue.severity === "Critical" && <AlertCircle size={14} className="text-red-400 shrink-0" />}
                      <span className="text-slate-200 font-medium">{issue.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">{getStatusBadge(issue.status)}</td>
                  <td className="px-4 py-3 text-slate-400">{issue.owner || "Unassigned"}</td>
                  <td className="px-4 py-3 font-mono text-slate-400 text-xs">{issue.dueDate || "—"}</td>
                </tr>
                {expandedId === issue.id && (
                  <tr key={`${issue.id}-detail`}>
                    <td colSpan={5} className="px-6 py-4 bg-slate-800/50 border-l-2 border-blue-500">
                      <div className="space-y-2 text-sm">
                        {issue.description && <p className="text-slate-300">{issue.description}</p>}
                        {issue.containmentAction && (
                          <div><span className="text-slate-500 font-semibold">Containment:</span> <span className="text-slate-300">{issue.containmentAction}</span></div>
                        )}
                        {issue.rootCause && (
                          <div><span className="text-slate-500 font-semibold">Root Cause:</span> <span className="text-slate-300">{issue.rootCause}</span></div>
                        )}
                        {issue.correctiveAction && (
                          <div><span className="text-slate-500 font-semibold">Corrective Action:</span> <span className="text-slate-300">{issue.correctiveAction}</span></div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
