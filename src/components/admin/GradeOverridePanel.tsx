import { useState } from "react";
import type { RubricCriterion } from "../../data/learning";
import type { RubricScore } from "../../context/LearningProgressContext";

interface GradeOverridePanelProps {
  rubric: RubricCriterion[];
  currentScores: RubricScore[];
  onSave: (scores: RubricScore[], reason: string) => void;
  onCancel: () => void;
}

/** Inline rubric editor for an Admin grade override — pre-filled from the current grade, not AI. */
export default function GradeOverridePanel({ rubric, currentScores, onSave, onCancel }: GradeOverridePanelProps) {
  const [levels, setLevels] = useState<number[]>(() =>
    rubric.map((criterion) => currentScores.find((s) => s.criterionId === criterion.id)?.levelIndex ?? 0)
  );
  const [reason, setReason] = useState("");

  const scores: RubricScore[] = rubric.map((criterion, i) => {
    const level = criterion.levels[levels[i]];
    return { criterionId: criterion.id, levelIndex: levels[i], points: level.points, feedback: level.descriptor };
  });
  const total = scores.reduce((sum, s) => sum + s.points, 0);
  const max = rubric.reduce((sum, c) => sum + c.maxPoints, 0);

  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
      <div className="flex flex-col gap-3">
        {rubric.map((criterion, ci) => (
          <div key={criterion.id}>
            <p className="text-xs font-semibold text-slate-700">{criterion.name}</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {criterion.levels.map((level, li) => {
                const selected = levels[ci] === li;
                return (
                  <button
                    key={level.label}
                    onClick={() => setLevels((prev) => prev.map((v, i) => (i === ci ? li : v)))}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      selected ? "bg-[#12294f] text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {level.label} ({level.points})
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <input
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="Reason for override (optional)"
        className="mt-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-700 outline-none focus:border-slate-400"
      />

      <div className="mt-3 flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-800">
          New total: {total}/{max} points
        </span>
        <div className="flex gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={() => onSave(scores, reason.trim())}
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700"
          >
            Save Override
          </button>
        </div>
      </div>
    </div>
  );
}
