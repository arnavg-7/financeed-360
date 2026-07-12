import { useMemo, useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import { User, Users, Code } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import RubricBuilder, { type RubricDraftRow } from "../../components/trainer/RubricBuilder";
import RubricTemplatePicker from "../../components/admin/RubricTemplatePicker";
import GradingPolicyEditor from "../../components/trainer/GradingPolicyEditor";
import AssessmentQuestionBuilder, {
  makeEmptyQuestionRow,
  type QuestionDraftRow,
} from "../../components/trainer/AssessmentQuestionBuilder";
import { useCourseContent } from "../../context/CourseContentContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { getCourseById } from "../../data/courses";
import { getLiveOutcomes } from "../../data/outcomes";
import {
  makeRubricCriterion,
  type AssignmentType,
  type Assignment,
  type SubmissionFormat,
} from "../../data/learning";
import type { GradingPolicy } from "../../data/gradingPolicy";
import {
  submissionFormatLabel,
  submissionFormatIcon,
  evaluationMethodLabel,
  deriveEvaluation,
} from "../../lib/submissionFormat";

const TYPE_OPTIONS: { value: AssignmentType; label: string; Icon: typeof User }[] = [
  { value: "individual", label: "Individual", Icon: User },
  { value: "group", label: "Group", Icon: Users },
  { value: "coding", label: "Coding", Icon: Code },
];

const SUBMISSION_FORMATS = Object.keys(submissionFormatLabel) as SubmissionFormat[];

export default function AssignmentAuthorPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { getPlan, addAssignment } = useCourseContent();
  const { settings } = useAdminSettings();

  const course = courseId ? getCourseById(courseId) : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<AssignmentType>("individual");
  const [submissionFormat, setSubmissionFormat] = useState<SubmissionFormat>("written");
  const [allowedFileKinds, setAllowedFileKinds] = useState("PDF, DOCX");
  const [releaseAfterModuleId, setReleaseAfterModuleId] = useState<string>("");
  const [outcomeIds, setOutcomeIds] = useState<string[]>([]);
  const [rubricRows, setRubricRows] = useState<RubricDraftRow[]>([
    { id: `crit-${Date.now()}`, name: "", description: "", maxPoints: 20 },
  ]);
  const [questionRows, setQuestionRows] = useState<QuestionDraftRow[]>([makeEmptyQuestionRow()]);
  const [policy, setPolicy] = useState<GradingPolicy>({ mode: "average" });

  const evaluation = deriveEvaluation(submissionFormat, settings.aiGradingEnabled);
  const isMcq = submissionFormat === "mcq";

  const canSave = useMemo(() => {
    if (title.trim().length === 0) return false;
    if (isMcq) {
      return questionRows.some((q) => q.question.trim() && q.options.every((o) => o.trim()));
    }
    return rubricRows.some((r) => r.name.trim().length > 0);
  }, [title, isMcq, questionRows, rubricRows]);

  if (!course || !plan || !courseId) {
    return <Navigate to="/trainer/courses" replace />;
  }

  function toggleOutcome(id: string) {
    setOutcomeIds((prev) => (prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]));
  }

  function save() {
    const assignment: Assignment = {
      id: `${courseId}-authored-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      type: submissionFormat === "coding" ? "coding" : type,
      submissionFormat,
      releaseAfterModuleId: releaseAfterModuleId || null,
      outcomeIds,
      rubric: isMcq
        ? []
        : rubricRows
            .filter((r) => r.name.trim())
            .map((r) => makeRubricCriterion(r.id, r.name.trim(), r.description.trim(), Number(r.maxPoints) || 1)),
      authored: true,
      ...(isMcq
        ? {
            questions: questionRows
              .filter((q) => q.question.trim())
              .map((q) => ({
                question: q.question.trim(),
                options: q.options,
                correctIndex: q.correctIndex,
                outcomeIds: q.outcomeIds,
              })),
          }
        : { gradingPolicy: policy }),
      ...(evaluation.isFile
        ? { allowedFileKinds: allowedFileKinds.split(",").map((k) => k.trim().toUpperCase()).filter(Boolean) }
        : {}),
      ...(type === "group" && !isMcq ? { groupSize: 3 } : {}),
    };
    addAssignment(courseId!, assignment);
    navigate(`/trainer/courses/${courseId}`);
  }

  return (
    <Shell>
      <PageHeader
        title="New Assignment"
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "My Courses", to: "/trainer/courses" },
          { label: course.title, to: `/trainer/courses/${courseId}` },
          { label: "New Assignment" },
        ]}
      />

      <div className="flex flex-col gap-6 rounded-2xl bg-white p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Build a Retirement Cash-Flow Model"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="What learners must do..."
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">Type</label>
            <div className="flex gap-2">
              {TYPE_OPTIONS.map((opt) => {
                const active = type === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setType(opt.value)}
                    className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors ${
                      active ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <opt.Icon size={15} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-800">Release</label>
            <select
              value={releaseAfterModuleId}
              onChange={(e) => setReleaseAfterModuleId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
            >
              <option value="">Available immediately</option>
              {plan.modules.map((m) => (
                <option key={m.id} value={m.id}>
                  After: {m.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">Submission format</label>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
            {SUBMISSION_FORMATS.map((f) => {
              const Icon = submissionFormatIcon[f];
              const active = submissionFormat === f;
              return (
                <button
                  key={f}
                  onClick={() => setSubmissionFormat(f)}
                  className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                    active ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <Icon size={14} />
                  {submissionFormatLabel[f]}
                </button>
              );
            })}
          </div>
          <p className="mt-2 text-xs text-slate-400">
            Evaluation: <span className="font-medium text-slate-500">{evaluationMethodLabel[evaluation.evaluationMethod]}</span>
            {evaluation.showsPlagiarism && " · similarity checked"}
            {evaluation.showsAutoTests && " · automated tests"}
          </p>
          {evaluation.isFile && (
            <div className="mt-3">
              <label className="mb-1.5 block text-xs font-medium text-slate-600">Accepted file types</label>
              <input
                value={allowedFileKinds}
                onChange={(e) => setAllowedFileKinds(e.target.value)}
                placeholder="PDF, DOCX, ZIP"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">Learning Outcomes</label>
          <div className="flex flex-wrap gap-2">
            {getLiveOutcomes().map((o) => {
              const active = outcomeIds.includes(o.id);
              return (
                <button
                  key={o.id}
                  onClick={() => toggleOutcome(o.id)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? "border-sky-400 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>

        {isMcq ? (
          <div className="border-t border-slate-100 pt-6">
            <p className="mb-3 text-sm text-slate-500">
              This is an auto-graded quiz — no rubric is needed. Learners are scored automatically on submit.
            </p>
            <AssessmentQuestionBuilder rows={questionRows} onChange={setQuestionRows} />
          </div>
        ) : (
          <>
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-3">
                <RubricTemplatePicker onApply={setRubricRows} />
              </div>
              <RubricBuilder rows={rubricRows} onChange={setRubricRows} />
            </div>

            <div className="border-t border-slate-100 pt-6">
              <GradingPolicyEditor policy={policy} onChange={setPolicy} rubricRows={rubricRows} />
            </div>
          </>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-100 pt-6">
          <button
            onClick={() => navigate(`/trainer/courses/${courseId}`)}
            className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={save}
            disabled={!canSave}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Publish Assignment
          </button>
        </div>
      </div>
    </Shell>
  );
}
