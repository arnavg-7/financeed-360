import { Check } from "lucide-react";

interface MatrixRow {
  id: string;
  label: string;
  sublabel?: string;
}

interface MatrixColumn {
  id: string;
  label: string;
}

interface AssignmentMatrixEditorProps {
  rows: MatrixRow[];
  columns: MatrixColumn[];
  isAssigned: (rowId: string, columnId: string) => boolean;
  onToggle: (rowId: string, columnId: string) => void;
}

/** Shared course<->trainer / course<->learner assignment grid, reused across Admin pages. */
export default function AssignmentMatrixEditor({ rows, columns, isAssigned, onToggle }: AssignmentMatrixEditorProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[600px] border-collapse text-sm">
        <thead>
          <tr>
            <th className="sticky left-0 bg-white px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              &nbsp;
            </th>
            {columns.map((col) => (
              <th
                key={col.id}
                className="px-2 py-2 text-center text-xs font-medium text-slate-500"
                style={{ minWidth: 90 }}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-slate-100">
              <td className="sticky left-0 bg-white px-3 py-2.5 text-left">
                <p className="text-sm font-medium text-slate-800">{row.label}</p>
                {row.sublabel && <p className="text-xs text-slate-400">{row.sublabel}</p>}
              </td>
              {columns.map((col) => {
                const assigned = isAssigned(row.id, col.id);
                return (
                  <td key={col.id} className="px-2 py-2.5 text-center">
                    <button
                      onClick={() => onToggle(row.id, col.id)}
                      className={`mx-auto flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                        assigned
                          ? "border-[#12294f] bg-[#12294f] text-white"
                          : "border-slate-200 text-transparent hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <Check size={14} />
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
