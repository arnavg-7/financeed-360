import { Sailboat } from "lucide-react";
import type { LearningOutcome } from "../data/outcomes";
import { getCompetencyLevel, competencyLevelStyles } from "../lib/gamification";

export interface AchievedOutcomeEntry {
  outcome: LearningOutcome;
  stats?: { earned: number; possible: number };
}

export default function OutcomeBreakdown({ achievedOutcomes }: { achievedOutcomes: AchievedOutcomeEntry[] }) {
  if (achievedOutcomes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
        <Sailboat size={40} className="text-slate-300" />
        <p className="text-base font-medium text-slate-700">No Outcomes Tracked Yet</p>
        <p className="max-w-sm text-sm text-slate-500">
          Complete lessons, assignments, and assessments to start building your competency profile.
        </p>
      </div>
    );
  }

  const categories = Array.from(new Set(achievedOutcomes.map((e) => e.outcome.category)));

  return (
    <div className="flex flex-col gap-8">
      {categories.map((category) => (
        <div key={category}>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">{category}</h3>
          <div className="mt-3 flex flex-col gap-4">
            {achievedOutcomes
              .filter((entry) => entry.outcome.category === category)
              .map(({ outcome, stats }) => {
                const percent = stats ? Math.round((stats.earned / stats.possible) * 100) : 0;
                const level = getCompetencyLevel(stats);
                return (
                  <div key={outcome.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium text-slate-800">
                        {outcome.label}
                        <span
                          className={`rounded-full px-2 py-0.5 text-xs font-medium ${competencyLevelStyles[level]}`}
                        >
                          {level}
                        </span>
                      </span>
                      <span className="font-semibold text-slate-900">{percent}%</span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-400">{outcome.description}</p>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-sky-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      ))}
    </div>
  );
}
