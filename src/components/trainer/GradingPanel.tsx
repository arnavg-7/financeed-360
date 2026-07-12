import { useState } from "react";
import { Sparkles, ShieldAlert, TerminalSquare, Users, PenLine } from "lucide-react";
import type { RubricCriterion, SubmissionFormat, SubmissionFile } from "../../data/learning";
import type { RubricScore } from "../../context/LearningProgressContext";
import { submissionFormatLabel, submissionFormatIcon } from "../../lib/submissionFormat";
import { gradeSubmissionWithAI, summarizeAiGrade } from "../../lib/aiGrading";
import SubmissionPreview from "./SubmissionPreview";

export interface GradingTarget {
  learnerName: string;
  courseTitle: string;
  assignmentTitle: string;
  rubric: RubricCriterion[];
  aiSuggestedScores: RubricScore[];
  submissionText?: string;
  /** The submission format — drives how the submission is previewed. */
  submissionFormat?: SubmissionFormat;
  /** Attached file/media uploads (previewable in-session when a URL is present). */
  submissionFiles?: SubmissionFile[];
  /** External-link submission URL. */
  submissionUrl?: string;
  /** Stable seed (the submission key) so an on-demand AI grade is deterministic for this submission. */
  gradingSeed?: string;
  /** 0-100 deterministic similarity signal; shown as a non-blocking pill when elevated. */
  similarityScore?: number;
  /** 0-100 simulated automated test pass rate, present for coding assignments. */
  autoTestPassRate?: number;
  /** When present, this is a group submission — the finalized grade applies to every member listed. */
  groupMemberNames?: string[];
}

interface GradingPanelProps {
  target: GradingTarget;
  onFinalize: (scores: RubricScore[], finalizedBy: "ai-accepted" | "trainer-adjusted", feedback: string) => void;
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
  const { rubric } = target;

  // The AI draft — seeded from the target, but a trainer can (re)generate it on demand below.
  const [aiScores, setAiScores] = useState<RubricScore[]>(target.aiSuggestedScores);
  const hasAiSuggestion = aiScores.length > 0;

  // Selected level index per criterion, pre-filled from the AI suggestion.
  // When there's no AI draft yet, every criterion starts unselected.
  const [levels, setLevels] = useState<number[]>(() =>
    rubric.map((criterion) => {
      const suggested = target.aiSuggestedScores.find((s) => s.criterionId === criterion.id);
      return suggested?.levelIndex ?? (target.aiSuggestedScores.length > 0 ? 1 : -1);
    })
  );
  const [feedback, setFeedback] = useState("");
  const format = target.submissionFormat ?? "written";
  const FormatIcon = submissionFormatIcon[format];

  /** Run (or re-run) the rubric-aware AI auto-grader and pre-fill the rubric from its draft. */
  function runAiGrade() {
    const seed = target.gradingSeed ?? `${target.learnerName}:${target.assignmentTitle}`;
    const result = gradeSubmissionWithAI(rubric, seed);
    setAiScores(result.scores);
    setLevels(rubric.map((c) => result.scores.find((s) => s.criterionId === c.id)?.levelIndex ?? 1));
  }

  const currentScores = scoreFor(rubric, levels);
  const total = currentScores.reduce((sum, s) => sum + s.points, 0);
  const maxTotal = rubric.reduce((sum, c) => sum + c.maxPoints, 0);
  const aiTotal = aiScores.reduce((sum, s) => sum + s.points, 0);
  const aiSummary = hasAiSuggestion ? summarizeAiGrade(rubric, aiScores) : "";
  const adjusted = levels.some((lvl, i) => lvl !== (aiScores.find((s) => s.criterionId === rubric[i].id)?.levelIndex ?? 1));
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
          <FormatIcon size={13} />
          Student's Submission · {submissionFormatLabel[format]}
        </p>
        <div className="mt-3">
          <SubmissionPreview
            files={target.submissionFiles}
            text={target.submissionText}
            url={target.submissionUrl}
            format={format}
          />
        </div>
      </div>

      {hasAiSuggestion ? (
        <div className="mt-4 rounded-xl bg-sky-50 px-4 py-3 text-sm text-sky-800">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 font-medium text-sky-700">
              <Sparkles size={16} />
              AI suggested {aiTotal}/{maxTotal} points
            </span>
            <button
              onClick={runAiGrade}
              className="shrink-0 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-50"
            >
              Re-run AI grade
            </button>
          </div>
          {aiSummary && <p className="mt-1.5 leading-relaxed text-sky-700/90">{aiSummary}</p>}
          <p className="mt-1.5 text-xs text-sky-600/80">
            Rubric-aware draft — adjust any criterion below, or accept as-is. A trainer always confirms.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <PenLine size={16} />
            No AI draft yet — grade manually, or let AI draft a rubric-aware grade for you to review.
          </span>
          <button
            onClick={runAiGrade}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100"
          >
            <Sparkles size={14} />
            Auto-grade with AI
          </button>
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
                  (aiScores.find((s) => s.criterionId === criterion.id)?.levelIndex ?? 1) === li;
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

      <div className="mt-4">
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-400">
          Feedback for learner (optional)
        </label>
        <textarea
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          rows={3}
          placeholder="Add personalized feedback the learner will see with their grade..."
          className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400"
        />
      </div>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900">
          Total: {total}/{maxTotal} points
        </span>
        <div className="flex gap-3">
          {hasAiSuggestion && (
            <button
              onClick={() => onFinalize(aiScores, "ai-accepted", feedback)}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Accept AI Suggestion
            </button>
          )}
          <button
            onClick={() =>
              onFinalize(
                currentScores,
                hasAiSuggestion ? (adjusted ? "trainer-adjusted" : "ai-accepted") : "trainer-adjusted",
                feedback
              )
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
