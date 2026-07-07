import { type GradingMode, type GradingPolicy, gradingModeLabel } from "../../data/gradingPolicy";
import type { RubricDraftRow } from "./RubricBuilder";

interface GradingPolicyEditorProps {
  policy: GradingPolicy;
  onChange: (policy: GradingPolicy) => void;
  rubricRows: RubricDraftRow[];
}

const MODES: GradingMode[] = ["average", "best-of-2", "best-of-3", "weighted", "pass-fail"];

export default function GradingPolicyEditor({ policy, onChange, rubricRows }: GradingPolicyEditorProps) {
  return (
    <div>
      <label className="text-sm font-medium text-slate-800">Grading Policy</label>
      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {MODES.map((mode) => {
          const active = policy.mode === mode;
          return (
            <button
              key={mode}
              onClick={() => onChange({ ...policy, mode })}
              className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                active
                  ? "border-[#12294f] bg-[#12294f] text-white"
                  : "border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {gradingModeLabel[mode]}
            </button>
          );
        })}
      </div>

      {policy.mode === "pass-fail" && (
        <div className="mt-4 flex items-center gap-2">
          <label className="text-sm text-slate-600">Pass threshold</label>
          <input
            type="number"
            min={0}
            max={100}
            value={policy.passThreshold ?? 60}
            onChange={(e) => onChange({ ...policy, passThreshold: Number(e.target.value) })}
            className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
          <span className="text-sm text-slate-400">%</span>
        </div>
      )}

      {policy.mode === "weighted" && (
        <div className="mt-4">
          <p className="text-xs text-slate-400">Relative weight per criterion</p>
          <div className="mt-2 flex flex-col gap-2">
            {rubricRows.map((row) => (
              <div key={row.id} className="flex items-center gap-3">
                <span className="flex-1 text-sm text-slate-700">{row.name || "Untitled criterion"}</span>
                <input
                  type="number"
                  min={0}
                  value={policy.weights?.[row.id] ?? 1}
                  onChange={(e) =>
                    onChange({
                      ...policy,
                      weights: { ...(policy.weights ?? {}), [row.id]: Number(e.target.value) },
                    })
                  }
                  className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {(policy.mode === "best-of-2" || policy.mode === "best-of-3") && (
        <p className="mt-3 text-xs text-slate-400">
          Learners may re-attempt up to {policy.mode === "best-of-2" ? 2 : 3} times; their best attempt counts.
        </p>
      )}
    </div>
  );
}
