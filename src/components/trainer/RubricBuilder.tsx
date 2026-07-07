import { Plus, Trash2 } from "lucide-react";

export interface RubricDraftRow {
  id: string;
  name: string;
  description: string;
  maxPoints: number;
}

interface RubricBuilderProps {
  rows: RubricDraftRow[];
  onChange: (rows: RubricDraftRow[]) => void;
}

export default function RubricBuilder({ rows, onChange }: RubricBuilderProps) {
  function update(id: string, patch: Partial<RubricDraftRow>) {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function add() {
    onChange([
      ...rows,
      { id: `crit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, name: "", description: "", maxPoints: 20 },
    ]);
  }
  function remove(id: string) {
    onChange(rows.filter((r) => r.id !== id));
  }

  const total = rows.reduce((s, r) => s + (Number(r.maxPoints) || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-800">Grading Rubric</label>
        <span className="text-xs text-slate-400">{total} points total · 4 levels auto-generated per criterion</span>
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center gap-3">
              <input
                value={row.name}
                onChange={(e) => update(row.id, { name: e.target.value })}
                placeholder="Criterion name (e.g. Goal Alignment)"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  min={1}
                  value={row.maxPoints}
                  onChange={(e) => update(row.id, { maxPoints: Number(e.target.value) })}
                  className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
                <span className="text-xs text-slate-400">pts</span>
              </div>
              <button
                onClick={() => remove(row.id)}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <input
              value={row.description}
              onChange={(e) => update(row.id, { description: e.target.value })}
              placeholder="What this criterion evaluates..."
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 outline-none focus:border-slate-400"
            />
          </div>
        ))}
      </div>

      <button
        onClick={add}
        className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <Plus size={15} />
        Add Criterion
      </button>
    </div>
  );
}
