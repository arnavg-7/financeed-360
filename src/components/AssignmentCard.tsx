import { useRef, useState } from "react";
import {
  Users,
  User,
  Clock,
  CheckCircle2,
  Sparkles,
  RotateCcw,
  UploadCloud,
  X,
  Link as LinkIcon,
} from "lucide-react";
import type { Assignment, SubmissionFile } from "../data/learning";
import { mockTeammates } from "../data/learning";
import type { AssignmentSubmission, SubmissionPayload } from "../context/LearningProgressContext";
import { useAdminSettings } from "../context/AdminSettingsContext";
import {
  formatOf,
  submissionFormatLabel,
  submissionFormatBlurb,
  submissionFormatIcon,
  evaluationMethodLabel,
  deriveEvaluation,
} from "../lib/submissionFormat";
import RubricFeedback from "./RubricFeedback";

interface AssignmentCardProps {
  assignment: Assignment;
  submission?: AssignmentSubmission;
  onSubmit: (payload: SubmissionPayload) => void;
  /** Provided only when the assignment's grading policy allows another attempt (best-of-N). */
  onResubmit?: () => void;
}

export default function AssignmentCard({ assignment, submission, onSubmit, onResubmit }: AssignmentCardProps) {
  const { settings } = useAdminSettings();
  const format = formatOf(assignment);
  const evaluation = deriveEvaluation(format, settings.aiGradingEnabled, assignment.evaluationMethod);
  const status = submission?.status ?? "not_submitted";
  const attemptCount = (submission?.attemptHistory?.length ?? 0) + (status === "graded" ? 1 : 0);

  const [text, setText] = useState("");
  const [url, setUrl] = useState("");
  const [files, setFiles] = useState<SubmissionFile[]>([]);
  const [answers, setAnswers] = useState<(number | null)[]>(
    () => (assignment.questions ?? []).map(() => null)
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  const FormatIcon = submissionFormatIcon[format];

  function pickFiles(list: FileList | null) {
    if (!list) return;
    const picked: SubmissionFile[] = Array.from(list).map((f) => ({
      name: f.name,
      kind: (f.name.split(".").pop() ?? "file").toUpperCase(),
      // In-session object URL so the trainer can actually preview the file while grading.
      url: URL.createObjectURL(f),
    }));
    setFiles((prev) => [...prev, ...picked]);
  }

  function canSubmit(): boolean {
    switch (format) {
      case "written":
      case "case_study":
      case "coding":
        return text.trim().length > 0;
      case "external_link":
        return /^https?:\/\/\S+/.test(url.trim());
      case "mcq":
        return answers.every((a) => a !== null) && answers.length > 0;
      default:
        return files.length > 0; // file_upload / image / video / audio / presentation
    }
  }

  function handleSubmit() {
    if (!canSubmit()) return;
    const payload: SubmissionPayload = {};
    if (format === "written" || format === "case_study" || format === "coding") payload.text = text;
    else if (format === "external_link") payload.url = url;
    else if (format === "mcq") payload.answers = answers;
    else payload.files = files;
    onSubmit(payload);
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-semibold text-slate-900">{assignment.title}</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          <FormatIcon size={13} />
          {submissionFormatLabel[format]}
        </span>
        {assignment.type === "group" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1 text-xs font-medium text-violet-600">
            <Users size={13} />
            Group
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
            <User size={13} />
            Individual
          </span>
        )}
      </div>

      <p className="mt-3 text-sm leading-relaxed text-slate-600">{assignment.description}</p>

      <p className="mt-2 text-xs text-slate-400">
        Evaluation: <span className="font-medium text-slate-500">{evaluationMethodLabel[evaluation.evaluationMethod]}</span>
        {evaluation.showsPlagiarism && " · similarity checked"}
        {evaluation.showsAutoTests && " · automated tests"}
      </p>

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
          <span className="text-xs text-slate-400">Your project team</span>
        </div>
      )}

      {evaluation.usesRubric && assignment.rubric.length > 0 && (
        <div className="mt-6 border-t border-slate-100 pt-6">
          <RubricFeedback rubric={assignment.rubric} scores={submission?.scores} />
        </div>
      )}

      {submission?.trainerFeedback && status === "graded" && (
        <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Instructor feedback</p>
          <p className="mt-1 text-sm text-slate-700">{submission.trainerFeedback}</p>
        </div>
      )}

      <div className="mt-6 border-t border-slate-100 pt-6">
        {status === "not_submitted" && (
          <>
            <label className="mb-2 block text-sm font-medium text-slate-800">Your Submission</label>
            <p className="mb-3 text-xs text-slate-400">{submissionFormatBlurb[format]}</p>

            {(format === "written" || format === "case_study" || format === "coding") && (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={
                  format === "coding"
                    ? "// Paste your solution here"
                    : format === "case_study"
                      ? "Write your case analysis..."
                      : "Summarize your submission..."
                }
                rows={format === "coding" ? 8 : 4}
                className={`w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400 ${
                  format === "coding" ? "bg-slate-900 font-mono text-slate-100 placeholder:text-slate-500" : ""
                }`}
              />
            )}

            {format === "external_link" && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 focus-within:border-slate-400">
                <LinkIcon size={16} className="shrink-0 text-slate-400" />
                <input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
            )}

            {format === "mcq" &&
              (assignment.questions ?? []).map((q, qi) => (
                <div key={qi} className="mb-4 rounded-xl border border-slate-100 p-4">
                  <p className="text-sm font-medium text-slate-800">
                    {qi + 1}. {q.question}
                  </p>
                  <div className="mt-3 flex flex-col gap-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setAnswers((prev) => prev.map((a, i) => (i === qi ? oi : a)))}
                        className={`rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
                          answers[qi] === oi
                            ? "border-sky-400 bg-sky-50 text-slate-900"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

            {evaluation.isFile && (
              <div>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-slate-500 hover:border-slate-400 hover:bg-slate-100"
                >
                  <UploadCloud size={22} />
                  <span className="text-sm font-medium">Click to attach</span>
                  {assignment.allowedFileKinds && (
                    <span className="text-xs text-slate-400">
                      Accepted: {assignment.allowedFileKinds.join(", ")}
                    </span>
                  )}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={(e) => pickFiles(e.target.files)}
                />
                {files.length > 0 && (
                  <div className="mt-3 flex flex-col gap-2">
                    {files.map((f, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2"
                      >
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                          {f.kind}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{f.name}</span>
                        <button
                          type="button"
                          onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}
                          className="text-slate-400 hover:text-slate-700"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <p className="mt-2 text-xs text-slate-400">
                  Kept in your browser for this session so your instructor can preview it while grading.
                </p>
              </div>
            )}

            <button
              onClick={handleSubmit}
              disabled={!canSubmit()}
              className="mt-4 rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {format === "mcq" ? "Submit Answers" : assignment.type === "group" ? "Submit for Team" : "Submit"}
            </button>
          </>
        )}

        {status === "graded" && submission?.autoScore && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={16} />
            Auto-graded: {submission.autoScore.correct}/{submission.autoScore.total} correct.
          </div>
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

        {status === "graded" && !submission?.autoScore && (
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
