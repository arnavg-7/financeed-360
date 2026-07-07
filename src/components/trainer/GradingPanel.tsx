import { useState } from "react";
import { Sparkles, ShieldAlert, TerminalSquare, Users, PenLine, FileText } from "lucide-react";
import type { RubricCriterion } from "../../data/learning";
import type { RubricScore } from "../../context/LearningProgressContext";

export interface GradingTarget {
  learnerName: string;
  courseTitle: string;
  assignmentTitle: string;
  rubric: RubricCriterion[];
  aiSuggestedScores: RubricScore[];
  submissionText?: string;
  /** 0-100 deterministic similarity signal; shown as a non-blocking pill when elevated. */
  similarityScore?: number;
  /** 0-100 simulated automated test pass rate, present for coding assignments. */
  autoTestPassRate?: number;
  /** When present, this is a group submission — the finalized grade applies to every member listed. */
  groupMemberNames?: string[];
}

interface GradingPanelProps {
  target: GradingTarget;
  onFinalize: (scores: RubricScore[], finalizedBy: "ai-accepted" | "trainer-adjusted") => void;
}

function scoreFor(rubric: RubricCriterion[], levels: number[]): RubricScore[] {
  return rubric.map((criterion, i) => {
    const raw = levels[i];
    if (raw == null || raw < 0) {
      return { criterionId: criterion.id, levelIndex: 0, points: 0, feedback: "" };
    }
    const idx = Math.min(raw, criterion.levels.length - 1);
    const level = criterion.levels[idx];
    return { criterionId: criterion.id, levelIndex: idx, points: level.points, feedback: level.descriptor };
  });
}

export default function GradingPanel({ target, onFinalize }: GradingPanelProps) {
  const { rubric, aiSuggestedScores } = target;
  const hasAiSuggestion = aiSuggestedScores.length > 0;

  // Selected level index per criterion, pre-filled from the AI suggestion.
  // When there's no AI draft (AI-assisted grading is off), every criterion starts unselected.
  const [levels, setLevels] = useState<number[]>(() =>
    rubric.map((criterion) => {
      const suggested = aiSuggestedScores.find((s) => s.criterionId === criterion.id);
      return suggested?.levelIndex ?? (hasAiSuggestion ? 1 : -1);
    })
  );

  const currentScores = scoreFor(rubric, levels);
  const total = currentScores.reduce((sum, s) => sum + s.points, 0);
  const maxTotal = rubric.reduce((sum, c) => sum + c.maxPoints, 0);
  const aiTotal = aiSuggestedScores.reduce((sum, s) => sum + s.points, 0);
  const adjusted = levels.some((lvl, i) => lvl !== (aiSuggestedScores.find((s) => s.criterionId === rubric[i].id)?.levelIndex ?? 1));
  const allSelected = levels.every((lvl) => lvl >= 0);

  const highSimilarity = (target.similarityScore ?? 0) >= 30;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <span className="font-medium text-slate-800">{target.learnerName}</span>
        <span>·</span>
        <span>{target.courseTitle}</span>
        <span>·</span>
        <span>{target.assignmentTitle}</span>
      </div>

      {target.groupMemberNames && target.groupMemberNames.length > 0 && (
        <div className="mt-3 flex items-start gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm text-violet-700">
          <Users size={16} className="mt-0.5 shrink-0" />
          <span>
            <span className="font-medium">Group submission.</span> This grade will be applied to all{" "}
            {target.groupMemberNames.length} team members: {target.groupMemberNames.join(", ")}.
          </span>
        </div>
      )}

      {highSimilarity && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-700">
          <ShieldAlert size={16} />
          Integrity check: {target.similarityScore}% similarity to other submissions — review before finalizing.
        </div>
      )}

      {typeof target.autoTestPassRate === "number" && (
        <div className="mt-3 flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-700">
          <TerminalSquare size={16} />
          Automated tests: {target.autoTestPassRate}% passed — review the code before finalizing.
        </div>
      )}

      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <FileText size={13} />
          Student's Submission
        </p>
        {target.submissionText ? (
          <p className="mt-2 max-h-52 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
            {target.submissionText}
          </p>
        ) : (
          <p className="mt-2 text-sm italic text-slate-400">
            No written submission was captured for this attempt.
          </p>
        )}
      </div>

      {hasAiSuggestion ? (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-sky-700">
          <Sparkles size={16} />
          AI suggested <span className="font-semibold">{aiTotal}/{maxTotal}</span> points. Adjust any criterion below, or accept as-is.
        </div>
      ) : (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm text-slate-600">
          <PenLine size={16} />
          AI-assisted grading is off — select a level for each criterion below to grade manually.
        </div>
      )}

      <div className="mt-4 flex flex-col gap-3">
        {rubric.map((criterion, ci) => (
          <div key={criterion.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">{criterion.name}</p>
              <span className="text-xs font-medium text-slate-400">{criterion.maxPoints} pts</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">{criterion.description}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {criterion.levels.map((level, li) => {
                const selected = levels[ci] === li;
                const isAi =
                  hasAiSuggestion &&
                  (aiSuggestedScores.find((s) => s.criterionId === criterion.id)?.levelIndex ?? 1) === li;
                return (
                  <button
                    key={level.label}
                    onClick={() => setLevels((prev) => prev.map((v, i) => (i === ci ? li : v)))}
                    className={`rounded-lg px-2.5 py-2 text-left transition-colors ${
                      selected
                        ? "bg-[#12294f] text-white"
                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                    }`}
                  >
                    <p className="text-[11px] font-semibold">
                      {level.label} <span className={selected ? "text-white/70" : "text-slate-400"}>({level.points})</span>
                      {isAi && <span className={`ml-1 ${selected ? "text-white/70" : "text-sky-600"}`}>· AI</span>}
                    </p>
                    <p className={`mt-1 text-[11px] leading-snug ${selected ? "text-white/80" : "text-slate-500"}`}>
                      {level.descriptor}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900">
          Total: {total}/{maxTotal} points
        </span>
        <div className="flex gap-3">
          {hasAiSuggestion && (
            <button
              onClick={() => onFinalize(aiSuggestedScores, "ai-accepted")}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Accept AI Suggestion
            </button>
          )}
          <button
            onClick={() =>
              onFinalize(currentScores, hasAiSuggestion ? (adjusted ? "trainer-adjusted" : "ai-accepted") : "trainer-adjusted")
            }
            disabled={!allSelected}
            className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Finalize Grade
          </button>
        </div>
      </div>
    </div>
  );
}
