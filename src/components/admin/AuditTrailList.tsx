import { History } from "lucide-react";
import type { GradeAuditEntry } from "../../context/AdminContext";

interface AuditTrailListProps {
  entries: GradeAuditEntry[];
}

/** Lightweight timeline of Admin grade overrides — starts empty, only grows from an override. */
export default function AuditTrailList({ entries }: AuditTrailListProps) {
  if (entries.length === 0) {
    return <p className="text-xs text-slate-400">No overrides recorded — this grade has not been changed by an Administrator.</p>;
  }

  return (
    <div className="flex flex-col gap-2">
      {[...entries].reverse().map((entry, i) => (
        <div key={i} className="flex items-start gap-2.5 rounded-xl border border-amber-100 bg-amber-50/60 p-3">
          <History size={14} className="mt-0.5 shrink-0 text-amber-600" />
          <div className="flex-1 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-slate-800">Admin override</span>
              <span className="text-slate-400">{new Date(entry.timestamp).toLocaleString()}</span>
            </div>
            <p className="mt-1 text-slate-600">
              {entry.previousTotalScore != null ? `${entry.previousTotalScore} → ` : ""}
              <span className="font-medium">{entry.newTotalScore} points</span>
            </p>
            {entry.reason && <p className="mt-1 italic text-slate-500">"{entry.reason}"</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
