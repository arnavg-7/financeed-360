import { useMemo, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Mail, ClipboardCheck, Sparkles, CheckCircle2, Clock, FileText, ChevronDown } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import GradingPanel, { type GradingTarget } from "../../components/trainer/GradingPanel";
import AnswerSheetView from "../../components/trainer/AnswerSheetView";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress, type RubricScore } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { getRosterLearnerById, initials } from "../../data/roster";
import { rosterKey, rosterAssessmentKey } from "../../data/rosterProgress";
import { getCourseById } from "../../data/courses";
import { getOutcomeById } from "../../data/outcomes";
import {
  getCourseOutcomeIds,
  getCompetencyLevelForOutcomeIds,
  competencyLevelStyles,
} from "../../lib/gamification";
import { computeSimilarityScore, computeAutoTestPassRate } from "../../lib/integritySignals";
import { deriveEvaluation, formatOf } from "../../lib/submissionFormat";
import type { Assignment } from "../../data/learning";

interface DisplaySubmission {
  status: string;
  scores?: RubricScore[];
  aiSuggestedScores?: RubricScore[];
  totalScore?: number;
  maxScore?: number;
  submissionText?: string;
  submissionFiles?: { name: string; kind: string }[];
  submissionUrl?: string;
}

const statusMeta: Record<string, { label: string; tone: string; Icon: typeof Clock }> = {
  not_submitted: { label: "Not submitted", tone: "bg-slate-100 text-slate-500", Icon: Clock },
  submitted: { label: "Submitted", tone: "bg-amber-50 text-amber-700", Icon: Clock },
  grading: { label: "AI drafting", tone: "bg-amber-50 text-amber-700", Icon: Sparkles },
  ai_suggested: { label: "Needs grading", tone: "bg-sky-50 text-sky-700", Icon: Sparkles },
  graded: { label: "Graded", tone: "bg-emerald-50 text-emerald-700", Icon: CheckCircle2 },
};

export default function TrainerLearnerDetailPage() {
  const { learnerId, courseId } = useParams();
  const { getPlan, getAssessmentQuestions } = useCourseContent();
  const { submissions, assessmentResults, finalizeGrade, courseProgressPercent, outcomeAchievement } =
    useLearningProgress();
  const { rosterSubmissions, rosterAssessmentResults, rosterProgressPercent, finalizeRosterGrade } = useTrainer();
  const { settings } = useAdminSettings();
  const [active, setActive] = useState<{ courseId: string; assignmentId: string } | null>(null);
  const [viewingAnswerSheetFor, setViewingAnswerSheetFor] = useState<string | null>(null);

  const learner = learnerId ? getRosterLearnerById(learnerId) : undefined;
  const isLive = Boolean(learner?.isLiveLearner);

  // Which courses to show: the scoped one, or all the learner is enrolled in.
  const courseIds = useMemo(() => {
    if (!learner) return [];
    if (courseId) return learner.enrolledCourseIds.includes(courseId) ? [courseId] : [];
    return learner.enrolledCourseIds;
  }, [learner, courseId]);

  const achievement = useMemo(() => {
    if (!learner) return {};
    if (isLive) return outcomeAchievement();
    // Mock learner: derive competency from their graded roster submissions.
    const res: Record<string, { earned: number; possible: number }> = {};
    Object.values(rosterSubmissions)
      .filter((s) => s.learnerId === learner.id && s.status === "graded" && s.totalScore != null && s.maxScore != null)
      .forEach((s) => {
        const plan = getPlan(s.courseId);
        const assignment = plan?.assignments.find((a) => a.id === s.assignmentId);
        if (!assignment) return;
        assignment.outcomeIds.forEach((oid) => {
          if (!res[oid]) res[oid] = { earned: 0, possible: 0 };
          res[oid].earned += s.totalScore!;
          res[oid].possible += s.maxScore!;
        });
      });
    return res;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [learner, isLive, rosterSubmissions, submissions]);

  // Course panels are collapsible; the first course starts expanded.
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(() => new Set(courseIds.slice(0, 1)));

  function toggleCourse(cid: string) {
    setExpandedCourses((prev) => {
      const next = new Set(prev);
      if (next.has(cid)) next.delete(cid);
      else next.add(cid);
      return next;
    });
  }

  if (!learner || courseIds.length === 0) {
    return <Navigate to="/trainer/roster" replace />;
  }

  function progressFor(cid: string): number {
    if (isLive) return courseProgressPercent(cid);
    return rosterProgressPercent[learner!.id]?.[cid] ?? 0;
  }

  function submissionFor(cid: string, assignmentId: string): DisplaySubmission | undefined {
    if (isLive) return submissions[`${cid}:${assignmentId}`];
    return rosterSubmissions[rosterKey(learner!.id, cid, assignmentId)];
  }

  function assessmentResultFor(cid: string) {
    if (isLive) return assessmentResults[cid];
    return rosterAssessmentResults[rosterAssessmentKey(learner!.id, cid)];
  }

  const activeAssignment: Assignment | undefined = active
    ? getPlan(active.courseId)?.assignments.find((a) => a.id === active.assignmentId)
    : undefined;
  const activeSubmission = active ? submissionFor(active.courseId, active.assignmentId) : undefined;

  const canReviewActive =
    active &&
    activeAssignment &&
    activeSubmission &&
    (Boolean(activeSubmission.aiSuggestedScores) ||
      (!settings.aiGradingEnabled && activeSubmission.status === "submitted"));

  const activeEvaluation =
    activeAssignment && deriveEvaluation(formatOf(activeAssignment), settings.aiGradingEnabled);

  const gradingTarget: GradingTarget | null =
    canReviewActive && active && activeAssignment && activeSubmission
      ? {
          learnerName: learner.name,
          courseTitle: getCourseById(active.courseId)?.title ?? active.courseId,
          assignmentTitle: activeAssignment.title,
          rubric: activeAssignment.rubric,
          aiSuggestedScores: activeSubmission.aiSuggestedScores ?? [],
          submissionText: activeSubmission.submissionText,
          submissionFormat: formatOf(activeAssignment),
          submissionFiles: activeSubmission.submissionFiles,
          submissionUrl: activeSubmission.submissionUrl,
          gradingSeed: isLive
            ? `${active.courseId}:${active.assignmentId}`
            : `${learner.id}:${active.courseId}:${active.assignmentId}`,
          similarityScore: activeEvaluation?.showsPlagiarism
            ? computeSimilarityScore(`${learner.id}:${active.courseId}:${active.assignmentId}`)
            : undefined,
          autoTestPassRate: activeEvaluation?.showsAutoTests
            ? computeAutoTestPassRate(`${learner.id}:${active.courseId}:${active.assignmentId}`)
            : undefined,
        }
      : null;

  function handleFinalize(scores: RubricScore[], finalizedBy: "ai-accepted" | "trainer-adjusted", feedback: string) {
    if (!active) return;
    if (isLive) finalizeGrade(active.courseId, active.assignmentId, scores, finalizedBy, feedback);
    else finalizeRosterGrade(learner!.id, active.courseId, active.assignmentId, scores, finalizedBy, feedback);
    setActive(null);
  }

  return (
    <Shell>
      <PageHeader
        title={learner.name}
        breadcrumbs={
          courseId
            ? [
                { label: "Trainer", to: "/trainer" },
                { label: "My Courses", to: "/trainer/courses" },
                { label: getCourseById(courseId)?.title ?? courseId, to: `/trainer/courses/${courseId}` },
                { label: learner.name },
              ]
            : [
                { label: "Trainer", to: "/trainer" },
                { label: "Learners", to: "/trainer/roster" },
                { label: learner.name },
              ]
        }
      />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-6">
        <span
          className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-bold text-white ${learner.avatarColor}`}
        >
          {initials(learner.name)}
        </span>
        <div className="flex-1">
          <p className="text-lg font-semibold text-slate-900">
            {learner.name}
            {isLive && (
              <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                Live
              </span>
            )}
          </p>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-400">
            <Mail size={13} />
            {learner.email}
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
          {learner.enrolledCourseIds.length} course{learner.enrolledCourseIds.length === 1 ? "" : "s"}
        </span>
      </div>

      <div className="flex flex-col gap-4">
        {courseIds.map((cid) => {
        const course = getCourseById(cid);
        const plan = getPlan(cid);
        if (!course || !plan) return null;
        const percent = progressFor(cid);
        const outcomeIds = getCourseOutcomeIds(cid);
        const expanded = expandedCourses.has(cid);

        return (
          <div key={cid} className="rounded-2xl bg-white">
            <button
              onClick={() => toggleCourse(cid)}
              className="flex w-full flex-wrap items-center justify-between gap-3 p-6 text-left"
            >
              <div className="flex items-center gap-3">
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-slate-400 transition-transform ${expanded ? "" : "-rotate-90"}`}
                />
                <h2 className="text-lg font-semibold text-slate-900">{course.title}</h2>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${percent}%` }} />
                </div>
                <span className="text-xs text-slate-400">{percent}% complete</span>
              </div>
            </button>

            {expanded && (
              <div className="border-t border-slate-100 px-6 pb-6 pt-5">
            {outcomeIds.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {outcomeIds.map((oid) => {
                  const outcome = getOutcomeById(oid);
                  if (!outcome) return null;
                  const level = getCompetencyLevelForOutcomeIds([oid], achievement);
                  return (
                    <span
                      key={oid}
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${competencyLevelStyles[level]}`}
                    >
                      {outcome.label}: {level}
                    </span>
                  );
                })}
              </div>
            )}

            <div className="mt-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Assignments</h3>
              <div className="mt-3 flex flex-col gap-2">
                {plan.assignments.map((assignment) => {
                  const sub = submissionFor(cid, assignment.id);
                  const status = sub?.status ?? "not_submitted";
                  const meta = statusMeta[status] ?? statusMeta.not_submitted;
                  const maxPoints = assignment.rubric.reduce((s, c) => s + c.maxPoints, 0);
                  return (
                    <div
                      key={assignment.id}
                      className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4"
                    >
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-800">{assignment.title}</p>
                        <p className="text-xs capitalize text-slate-400">{assignment.type} assignment</p>
                      </div>
                      {status === "graded" && (
                        <span className="text-sm font-semibold text-slate-900">
                          {sub?.totalScore}/{sub?.maxScore ?? maxPoints}
                        </span>
                      )}
                      <span
                        className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${meta.tone}`}
                      >
                        <meta.Icon size={13} />
                        {meta.label}
                      </span>
                      {(status === "ai_suggested" || (!settings.aiGradingEnabled && status === "submitted")) && (
                        <button
                          onClick={() => setActive({ courseId: cid, assignmentId: assignment.id })}
                          className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                        >
                          <ClipboardCheck size={14} />
                          Review &amp; Grade
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Final Assessment</h3>
              {(() => {
                const result = assessmentResultFor(cid);
                const questionCount = getAssessmentQuestions(cid).length;
                if (!result) {
                  return (
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-100 p-4">
                      <p className="text-sm text-slate-500">Not attempted yet · {questionCount} questions</p>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                        Not started
                      </span>
                    </div>
                  );
                }
                return (
                  <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-slate-800">Course Final Assessment</p>
                      <p className="text-xs text-slate-400">{questionCount} questions</p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {result.overallScore}/{result.overallTotal}
                    </span>
                    {result.answers && (
                      <button
                        onClick={() => setViewingAnswerSheetFor(cid)}
                        className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <FileText size={14} />
                        View Answer Sheet
                      </button>
                    )}
                  </div>
                );
              })()}
            </div>
              </div>
            )}
          </div>
        );
        })}
      </div>

      {viewingAnswerSheetFor &&
        (() => {
          const result = assessmentResultFor(viewingAnswerSheetFor);
          if (!result?.answers) return null;
          return (
            <DetailModal
              title="Answer Sheet"
              subtitle={`${learner.name} · ${getCourseById(viewingAnswerSheetFor)?.title ?? viewingAnswerSheetFor}`}
              onClose={() => setViewingAnswerSheetFor(null)}
            >
              <AnswerSheetView
                questions={getAssessmentQuestions(viewingAnswerSheetFor)}
                answers={result.answers}
                overallScore={result.overallScore}
                overallTotal={result.overallTotal}
              />
            </DetailModal>
          );
        })()}

      {gradingTarget && (
        <DetailModal
          title="Review Submission"
          subtitle="Accept the AI-suggested grade or adjust any criterion before finalizing."
          onClose={() => setActive(null)}
        >
          <GradingPanel target={gradingTarget} onFinalize={handleFinalize} />
        </DetailModal>
      )}
    </Shell>
  );
}
