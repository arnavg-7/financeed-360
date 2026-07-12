import { useState } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { Plus, User, Users, Code, FileText, BarChart3, ArrowRight, ClipboardList, Pencil } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import AnswerSheetView from "../../components/trainer/AnswerSheetView";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { getCourseById } from "../../data/courses";
import { gradingModeLabel } from "../../data/gradingPolicy";
import { rosterKey, rosterAssessmentKey } from "../../data/rosterProgress";
import { initials } from "../../data/roster";
import { formatOf, submissionFormatShort } from "../../lib/submissionFormat";
import type { AssignmentType } from "../../data/learning";

const typeIcon: Record<AssignmentType, typeof User> = { individual: User, group: Users, coding: Code };

export default function TrainerCoursePage() {
  const { courseId } = useParams();
  const { getPlan, getAssessmentQuestions, announcements, addAnnouncement } = useCourseContent();
  const { submissions, assessmentResults, courseProgressPercent } = useLearningProgress();
  const { roster, rosterSubmissions, rosterAssessmentResults, rosterProgressPercent } = useTrainer();
  const [viewingAnswerSheetFor, setViewingAnswerSheetFor] = useState<string | null>(null);

  const course = courseId ? getCourseById(courseId) : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  if (!course || !plan || !courseId) {
    return <Navigate to="/trainer/courses" replace />;
  }

  const courseAnnouncements = announcements[courseId] ?? [];

  // Enrolled learners in this course + their per-course progress and pending-grading counts.
  const enrolledLearners = roster
    .filter((l) => l.enrolledCourseIds.includes(courseId))
    .map((l) => {
      const isLive = Boolean(l.isLiveLearner);
      const progress = isLive ? courseProgressPercent(courseId) : rosterProgressPercent[l.id]?.[courseId] ?? 0;
      const pending = plan.assignments.filter((a) => {
        const sub = isLive
          ? submissions[`${courseId}:${a.id}`]
          : rosterSubmissions[rosterKey(l.id, courseId, a.id)];
        return sub?.status === "ai_suggested";
      }).length;
      return { learner: l, progress, pending };
    })
    .sort((a, b) => a.progress - b.progress);

  const avgProgress =
    enrolledLearners.length > 0
      ? Math.round(enrolledLearners.reduce((s, e) => s + e.progress, 0) / enrolledLearners.length)
      : 0;
  const pendingTotal = enrolledLearners.reduce((s, e) => s + e.pending, 0);

  const kpis = [
    { label: "Enrolled", value: enrolledLearners.length },
    { label: "Avg. progress", value: `${avgProgress}%` },
    { label: "Awaiting grading", value: pendingTotal },
    { label: "Assignments", value: plan.assignments.length },
  ];

  const assessmentQuestions = getAssessmentQuestions(courseId);
  const releaseModule = plan.modules.find((m) => m.id === plan.finalAssessmentReleaseAfterModuleId);

  // Every learner who has attempted the final assessment, with their score.
  const assessmentAttempts = roster
    .filter((l) => l.enrolledCourseIds.includes(courseId))
    .map((l) => {
      const isLive = Boolean(l.isLiveLearner);
      const result = isLive ? assessmentResults[courseId] : rosterAssessmentResults[rosterAssessmentKey(l.id, courseId)];
      return { learner: l, result };
    })
    .filter((a) => Boolean(a.result));

  function postAnnouncement() {
    if (!annTitle.trim() || !annBody.trim()) return;
    addAnnouncement(courseId!, annTitle.trim(), annBody.trim());
    setAnnTitle("");
    setAnnBody("");
  }

  return (
    <Shell>
      <PageHeader
        title={course.title}
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "My Courses", to: "/trainer/courses" },
          { label: course.title },
        ]}
      />

      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {kpis.map((s) => (
          <div key={s.label} className="rounded-2xl bg-white px-6 py-5">
            <p className="text-3xl font-semibold text-slate-900">{s.value}</p>
            <p className="mt-1 text-sm text-slate-400">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Enrolled Learners</h2>
        <div className="mt-4 flex flex-col gap-2">
          {enrolledLearners.map(({ learner, progress, pending }) => (
            <Link
              key={learner.id}
              to={`/trainer/courses/${courseId}/students/${learner.id}`}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50"
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${learner.avatarColor}`}
              >
                {initials(learner.name)}
              </span>
              <div className="min-w-[160px] flex-1">
                <p className="text-sm font-semibold text-slate-900">
                  {learner.name}
                  {learner.isLiveLearner && (
                    <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                      Live
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-400">{learner.email}</p>
              </div>
              {pending > 0 && (
                <span className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                  {pending} to grade
                </span>
              )}
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${progress < 35 ? "bg-rose-400" : "bg-[#12294f]"}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <span className="w-9 text-xs text-slate-400">{progress}%</span>
              </div>
              <ArrowRight size={16} className="shrink-0 text-slate-400" />
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Assignments</h2>
          <div className="flex items-center gap-2">
            <Link
              to={`/trainer/courses/${courseId}/analytics`}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <BarChart3 size={15} />
              Analytics
            </Link>
            <Link
              to={`/trainer/courses/${courseId}/assignments/new`}
              className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
            >
              <Plus size={15} />
              New Assignment
            </Link>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {plan.assignments.map((a) => {
            const Icon = typeIcon[a.type];
            const points = a.rubric.reduce((s, c) => s + c.maxPoints, 0);
            return (
              <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                  <Icon size={16} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {a.title}
                    {a.authored && (
                      <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-600">
                        Authored
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatOf(a) === "mcq"
                      ? `${a.questions?.length ?? 0} questions · Auto-graded`
                      : `${a.rubric.length} criteria · ${points} pts · ${gradingModeLabel[a.gradingPolicy?.mode ?? "average"]}`}
                  </p>
                </div>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {submissionFormatShort[formatOf(a)]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Final Assessment</h2>
            <p className="mt-1 text-sm text-slate-500">
              {assessmentQuestions.length} question{assessmentQuestions.length === 1 ? "" : "s"} · Unlocks after{" "}
              {releaseModule ? releaseModule.title : "the last module"}
            </p>
          </div>
          <Link
            to={`/trainer/courses/${courseId}/assessment`}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Pencil size={15} />
            Edit Assessment
          </Link>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {assessmentAttempts.length === 0 ? (
            <p className="text-sm text-slate-400">No learners have attempted the final assessment yet.</p>
          ) : (
            assessmentAttempts.map(({ learner, result }) => (
              <div key={learner.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${learner.avatarColor}`}
                >
                  {initials(learner.name)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900">{learner.name}</p>
                  {learner.isLiveLearner && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                      Live
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  <ClipboardList size={13} />
                  {result!.overallScore}/{result!.overallTotal}
                </span>
                {result!.answers && (
                  <button
                    onClick={() => setViewingAnswerSheetFor(learner.id)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <FileText size={14} />
                    View Answer Sheet
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Announcements</h2>
        <div className="mt-4 flex flex-col gap-3">
          <input
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement title"
            className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
          <textarea
            value={annBody}
            onChange={(e) => setAnnBody(e.target.value)}
            rows={2}
            placeholder="Share an update with everyone enrolled in this course..."
            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
          <div className="flex justify-end">
            <button
              onClick={postAnnouncement}
              disabled={!annTitle.trim() || !annBody.trim()}
              className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <FileText size={15} />
              Post Announcement
            </button>
          </div>
        </div>

        {courseAnnouncements.length > 0 && (
          <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5">
            {courseAnnouncements.map((ann) => (
              <div key={ann.id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{ann.title}</p>
                  <span className="text-xs text-slate-400">
                    {new Date(ann.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{ann.body}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {viewingAnswerSheetFor &&
        (() => {
          const attempt = assessmentAttempts.find((a) => a.learner.id === viewingAnswerSheetFor);
          if (!attempt?.result?.answers) return null;
          return (
            <DetailModal
              title="Answer Sheet"
              subtitle={`${attempt.learner.name} · ${course.title}`}
              onClose={() => setViewingAnswerSheetFor(null)}
            >
              <AnswerSheetView
                questions={assessmentQuestions}
                answers={attempt.result.answers}
                overallScore={attempt.result.overallScore}
                overallTotal={attempt.result.overallTotal}
              />
            </DetailModal>
          );
        })()}
    </Shell>
  );
}
