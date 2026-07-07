import type { RubricCriterion } from "../data/learning";

interface RubricScore {
  criterionId: string;
  levelIndex: number;
  points: number;
  feedback: string;
}

interface RubricFeedbackProps {
  rubric: RubricCriterion[];
  scores?: RubricScore[];
}

export default function RubricFeedback({ rubric, scores }: RubricFeedbackProps) {
  const graded = Boolean(scores);
  const totalPoints = rubric.reduce((sum, c) => sum + c.maxPoints, 0);
  const earnedPoints = scores?.reduce((sum, s) => sum + s.points, 0) ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-semibold text-slate-900">
          {graded ? "Rubric Feedback" : "Grading Rubric"}
        </h4>
        {graded && (
          <span className="text-sm font-semibold text-slate-900">
            {earnedPoints}/{totalPoints} points
          </span>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-3">
        {rubric.map((criterion) => {
          const score = scores?.find((s) => s.criterionId === criterion.id);
          return (
            <div key={criterion.id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-800">{criterion.name}</p>
                <span className="text-xs font-medium text-slate-400">{criterion.maxPoints} pts</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">{criterion.description}</p>

              {score ? (
                <div className="mt-3 rounded-lg bg-sky-50 px-3 py-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-700">
                      {criterion.levels[score.levelIndex]?.label ?? "Evaluated"}
                    </span>
                    <span className="text-xs font-semibold text-sky-700">{score.points} pts</span>
                  </div>
                  <p className="mt-1 text-xs text-sky-700">{score.feedback}</p>
                </div>
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {criterion.levels.map((level) => (
                    <div key={level.label} className="rounded-lg bg-slate-50 px-2.5 py-2">
                      <p className="text-[11px] font-semibold text-slate-700">
                        {level.label} <span className="text-slate-400">({level.points})</span>
                      </p>
                      <p className="mt-1 text-[11px] leading-snug text-slate-500">{level.descriptor}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
