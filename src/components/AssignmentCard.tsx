import { useState } from "react";
import { Users, User, Clock, CheckCircle2, Sparkles, RotateCcw } from "lucide-react";
import type { Assignment } from "../data/learning";
import { mockTeammates } from "../data/learning";
import type { AssignmentSubmission } from "../context/LearningProgressContext";
import RubricFeedback from "./RubricFeedback";

interface AssignmentCardProps {
  assignment: Assignment;
  submission?: AssignmentSubmission;
  onSubmit: (note: string) => void;
  /** Provided only when the assignment's grading policy allows another attempt (best-of-N). */
  onResubmit?: () => void;
}

export default function AssignmentCard({ assignment, submission, onSubmit, onResubmit }: AssignmentCardProps) {
  const [note, setNote] = useState("");
  const status = submission?.status ?? "not_submitted";
  const attemptCount = (submission?.attemptHistory?.length ?? 0) + (status === "graded" ? 1 : 0);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{assignment.title}</h2>
        {assignment.type === "group" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
            <Users size={13} />
            Group Assignment
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
            <User size={13} />
            Individual Assignment
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-600">{assignment.description}</p>

      {assignment.type === "group" && (
        <div className="mt-4 flex items-center gap-3">
          <div className="flex -space-x-2">
            {mockTeammates.map((teammate) => (
              <span
                key={teammate.id}
                title={teammate.name}
                className={`flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold text-white ${teammate.avatarColor}`}
              >
                {teammate.name
                  .split(" ")
                  .map((part) => part[0])
                  .join("")}
              </span>
            ))}
          </div>
          <span className="group relative flex items-center text-xs text-slate-400">
            Your project team
          </span>
        </div>
      )}

      <div className="mt-6 border-t border-slate-100 pt-6">
        <RubricFeedback rubric={assignment.rubric} scores={submission?.scores} />
      </div>

      <div className="mt-6 border-t border-slate-100 pt-6">
        {status === "not_submitted" && (
          <>
            <label className="mb-2 block text-sm font-medium text-slate-800">
              {assignment.type === "coding" ? "Your Code Submission" : "Your Submission"}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={
                assignment.type === "coding"
                  ? "// Paste your solution here"
                  : assignment.type === "group"
                    ? "Summarize your team's submission..."
                    : "Summarize your submission..."
              }
              rows={assignment.type === "coding" ? 8 : 4}
              className={`w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400 ${
                assignment.type === "coding" ? "bg-slate-900 font-mono text-slate-100 placeholder:text-slate-500" : ""
              }`}
            />
            {assignment.type === "coding" && (
              <p className="mt-2 text-xs text-slate-400">
                Automated tests run on submit; your instructor reviews the results before finalizing.
              </p>
            )}
            <button
              onClick={() => note.trim() && onSubmit(note)}
              disabled={!note.trim()}
              className="mt-4 rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {assignment.type === "group" ? "Submit for Team" : "Submit Assignment"}
            </button>
          </>
        )}

        {status === "submitted" && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
            <Clock size={16} />
            Submitted — waiting to be graded.
          </div>
        )}

        {status === "grading" && (
          <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
            <Sparkles size={16} className="animate-pulse" />
            AI is drafting a suggested grade...
          </div>
        )}

        {status === "ai_suggested" && (
          <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-4 py-3 text-sm font-medium text-sky-700">
            <Sparkles size={16} />
            AI has drafted a grade — awaiting instructor confirmation.
          </div>
        )}

        {status === "graded" && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              <CheckCircle2 size={16} />
              Graded by your instructor — see rubric feedback above.
            </div>
            {onResubmit && (
              <button
                onClick={onResubmit}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <RotateCcw size={15} />
                Re-attempt (attempt {attemptCount + 1})
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
