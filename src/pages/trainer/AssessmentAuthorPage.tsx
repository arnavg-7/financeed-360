import { useMemo, useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import AssessmentQuestionBuilder, {
  makeEmptyQuestionRow,
  type QuestionDraftRow,
} from "../../components/trainer/AssessmentQuestionBuilder";
import { useCourseContent } from "../../context/CourseContentContext";
import { getCourseById, type AssessmentQuestion } from "../../data/courses";

function toDraftRows(questions: AssessmentQuestion[]): QuestionDraftRow[] {
  if (questions.length === 0) return [makeEmptyQuestionRow()];
  return questions.map((q, i) => ({
    id: `existing-${i}`,
    question: q.question,
    options: q.options,
    correctIndex: q.correctIndex,
    outcomeIds: q.outcomeIds ?? [],
  }));
}

export default function AssessmentAuthorPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { getPlan, getAssessmentQuestions, setAssessmentQuestions, updateFinalAssessmentReleaseModule } =
    useCourseContent();

  const course = courseId ? getCourseById(courseId) : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  const [rows, setRows] = useState<QuestionDraftRow[]>(() =>
    courseId ? toDraftRows(getAssessmentQuestions(courseId)) : [makeEmptyQuestionRow()]
  );
  const [releaseModuleId, setReleaseModuleId] = useState(
    plan?.finalAssessmentReleaseAfterModuleId ?? ""
  );

  const canSave = useMemo(
    () =>
      rows.length > 0 &&
      rows.every((r) => r.question.trim().length > 0 && r.options.every((o) => o.trim().length > 0)),
    [rows]
  );

  if (!course || !plan || !courseId) {
    return <Navigate to="/trainer/courses" replace />;
  }

  function save() {
    const questions: AssessmentQuestion[] = rows.map((r) => ({
      question: r.question.trim(),
      options: r.options.map((o) => o.trim()),
      correctIndex: r.correctIndex,
      outcomeIds: r.outcomeIds,
    }));
    setAssessmentQuestions(courseId!, questions);
    if (releaseModuleId) updateFinalAssessmentReleaseModule(courseId!, releaseModuleId);
    navigate(`/trainer/courses/${courseId}`);
  }

  return (
    <Shell>
      <PageHeader
        title="Final Assessment"
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "My Courses", to: "/trainer/courses" },
          { label: course.title, to: `/trainer/courses/${courseId}` },
          { label: "Final Assessment" },
        ]}
      />

      <div className="flex flex-col gap-6 rounded-2xl bg-white p-6">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-800">Release</label>
          <select
            value={releaseModuleId}
            onChange={(e) => setReleaseModuleId(e.target.value)}
            className="w-full max-w-sm rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
          >
            {plan.modules.map((m) => (
              <option key={m.id} value={m.id}>
                Unlock after: {m.title}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-400">
            Learners can take this assessment once they complete every lesson in the selected module.
          </p>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <AssessmentQuestionBuilder rows={rows} onChange={setRows} />
        </div>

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
            Save Assessment
          </button>
        </div>
      </div>
    </Shell>
  );
}
