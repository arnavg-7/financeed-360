import { useMemo, useState } from "react";
import { useParams, Navigate, Link } from "react-router-dom";
import { Sparkles, Users, User, Code, Zap } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import GradingPanel, { type GradingTarget } from "../../components/trainer/GradingPanel";
import { useTrainerGradingItems, type GradingQueueItem } from "../../hooks/useTrainerGradingItems";
import { useLearningProgress, type RubricScore } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { getCourseById } from "../../data/courses";
import { initials } from "../../data/roster";
import { computeSimilarityScore, computeAutoTestPassRate } from "../../lib/integritySignals";
import { deriveEvaluation, submissionFormatShort } from "../../lib/submissionFormat";
import type { AssignmentType } from "../../data/learning";

const typeIcon: Record<AssignmentType, typeof User> = { individual: User, group: Users, coding: Code };

interface GroupCluster {
  assignmentId: string;
  assignmentTitle: string;
  members: GradingQueueItem[];
}

type ActiveTarget =
  | { mode: "single"; item: GradingQueueItem }
  | { mode: "group"; cluster: GroupCluster };

export default function CourseGradingQueuePage() {
  const { courseId } = useParams();
  const allItems = useTrainerGradingItems();
  const { finalizeGrade } = useLearningProgress();
  const { finalizeRosterGrade } = useTrainer();
  const { settings } = useAdminSettings();
  const [active, setActive] = useState<ActiveTarget | null>(null);

  const course = courseId ? getCourseById(courseId) : undefined;
  const courseItems = useMemo(() => allItems.filter((i) => i.courseId === courseId), [allItems, courseId]);

  const individualItems = courseItems.filter((i) => i.assignmentType !== "group");
  const groupClusters = useMemo<GroupCluster[]>(() => {
    const byAssignment = new Map<string, GradingQueueItem[]>();
    courseItems
      .filter((i) => i.assignmentType === "group")
      .forEach((i) => {
        const list = byAssignment.get(i.assignmentId) ?? [];
        list.push(i);
        byAssignment.set(i.assignmentId, list);
      });
    return Array.from(byAssignment.entries()).map(([assignmentId, members]) => ({
      assignmentId,
      assignmentTitle: members[0].assignmentTitle,
      members,
    }));
  }, [courseItems]);

  if (!course || !courseId) {
    return <Navigate to="/trainer/grading" replace />;
  }

  function finalizeOne(
    item: GradingQueueItem,
    scores: RubricScore[],
    finalizedBy: "ai-accepted" | "trainer-adjusted",
    feedback = ""
  ) {
    if (item.isLive) finalizeGrade(item.courseId, item.assignmentId, scores, finalizedBy, feedback);
    else finalizeRosterGrade(item.learnerId, item.courseId, item.assignmentId, scores, finalizedBy, feedback);
  }

  function aiGradeOne(item: GradingQueueItem) {
    finalizeOne(item, item.aiSuggestedScores, "ai-accepted");
  }

  function aiGradeGroup(cluster: GroupCluster) {
    cluster.members.forEach((m) => finalizeOne(m, m.aiSuggestedScores, "ai-accepted"));
  }

  // A team is only AI-gradeable if every member has an AI draft — a mix (e.g. a live learner
  // submitted while AI-assisted grading was off, alongside a pre-seeded AI-drafted roster member)
  // must fall back to manual review rather than silently grading someone with an empty rubric.
  function groupHasAi(cluster: GroupCluster): boolean {
    return cluster.members.every((m) => m.aiSuggestedScores.length > 0);
  }

  function aiGradeAllPending() {
    individualItems.filter((i) => i.aiSuggestedScores.length > 0).forEach(aiGradeOne);
    groupClusters.filter(groupHasAi).forEach(aiGradeGroup);
  }

  const anyAiGradeable =
    individualItems.some((i) => i.aiSuggestedScores.length > 0) || groupClusters.some(groupHasAi);

  const gradingTarget: GradingTarget | null = (() => {
    if (!active) return null;
    if (active.mode === "single") {
      const item = active.item;
      const evaluation = deriveEvaluation(item.submissionFormat, settings.aiGradingEnabled);
      return {
        learnerName: item.learnerName,
        courseTitle: item.courseTitle,
        assignmentTitle: item.assignmentTitle,
        rubric: item.rubric,
        aiSuggestedScores: item.aiSuggestedScores,
        submissionText: item.submissionText,
        submissionFormat: item.submissionFormat,
        submissionFiles: item.submissionFiles,
        submissionUrl: item.submissionUrl,
        gradingSeed: item.isLive
          ? `${item.courseId}:${item.assignmentId}`
          : `${item.learnerId}:${item.courseId}:${item.assignmentId}`,
        similarityScore: evaluation.showsPlagiarism ? computeSimilarityScore(item.key) : undefined,
        autoTestPassRate: evaluation.showsAutoTests ? computeAutoTestPassRate(item.key) : undefined,
      };
    }
    const cluster = active.cluster;
    const first = cluster.members[0];
    const evaluation = deriveEvaluation(first.submissionFormat, settings.aiGradingEnabled);
    return {
      learnerName: `${cluster.members.length} team members`,
      courseTitle: course.title,
      assignmentTitle: cluster.assignmentTitle,
      rubric: first.rubric,
      aiSuggestedScores: groupHasAi(cluster) ? first.aiSuggestedScores : [],
      submissionText: first.submissionText,
      submissionFormat: first.submissionFormat,
      submissionFiles: first.submissionFiles,
      submissionUrl: first.submissionUrl,
      gradingSeed: first.isLive
        ? `${first.courseId}:${first.assignmentId}`
        : `${first.learnerId}:${first.courseId}:${first.assignmentId}`,
      autoTestPassRate: evaluation.showsAutoTests ? computeAutoTestPassRate(first.key) : undefined,
      groupMemberNames: cluster.members.map((m) => m.learnerName),
    };
  })();

  function handleFinalize(scores: RubricScore[], finalizedBy: "ai-accepted" | "trainer-adjusted", feedback: string) {
    if (!active) return;
    if (active.mode === "single") {
      finalizeOne(active.item, scores, finalizedBy, feedback);
    } else {
      active.cluster.members.forEach((m) => finalizeOne(m, scores, finalizedBy, feedback));
    }
    setActive(null);
  }

  const totalPending = courseItems.length;

  return (
    <Shell>
      <PageHeader
        title={`${course.title} — Grading`}
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "Grading Queue", to: "/trainer/grading" },
          { label: course.title },
        ]}
      />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-6">
        <div>
          <p className="text-2xl font-semibold text-slate-900">{totalPending}</p>
          <p className="text-sm text-slate-400">Submissions awaiting your review in this course</p>
        </div>
        {totalPending > 0 && anyAiGradeable && (
          <button
            onClick={aiGradeAllPending}
            className="flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-5 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-100"
          >
            <Zap size={15} />
            AI Grade All Pending
          </button>
        )}
      </div>

      {totalPending === 0 ? (
        <div className="rounded-2xl bg-white p-6">
          <p className="text-sm text-slate-400">Nothing to grade in this course right now. Great work!</p>
        </div>
      ) : (
        <>
          {groupClusters.length > 0 && (
            <div className="rounded-2xl bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <Users size={18} className="text-violet-500" />
                Group Assignments
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Each team's submission is graded once — the grade applies to every member.
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {groupClusters.map((cluster) => {
                  const hasAi = groupHasAi(cluster);
                  const aiTotal = cluster.members[0].aiSuggestedScores.reduce((s, x) => s + x.points, 0);
                  const maxTotal = cluster.members[0].rubric.reduce((s, c) => s + c.maxPoints, 0);
                  return (
                    <div key={cluster.assignmentId} className="rounded-xl border border-slate-100 p-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                          <Users size={16} />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-900">{cluster.assignmentTitle}</p>
                          <p className="text-xs text-slate-400">
                            {cluster.members.length} member{cluster.members.length === 1 ? "" : "s"} pending
                          </p>
                        </div>
                        {hasAi ? (
                          <span className="flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                            <Sparkles size={13} />
                            AI: {aiTotal}/{maxTotal}
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                            Needs manual grading
                          </span>
                        )}
                        {hasAi && (
                          <button
                            onClick={() => aiGradeGroup(cluster)}
                            className="flex items-center gap-1.5 rounded-xl border border-sky-200 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
                          >
                            <Zap size={14} />
                            AI Grade All
                          </button>
                        )}
                        <button
                          onClick={() => setActive({ mode: "group", cluster })}
                          className="rounded-xl bg-[#12294f] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                        >
                          Review &amp; Grade Group
                        </button>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 pl-12">
                        {cluster.members.map((m) => (
                          <Link
                            key={m.key}
                            to={`/trainer/courses/${courseId}/learners/${m.learnerId}`}
                            className="flex items-center gap-1.5 rounded-full bg-slate-50 py-1 pl-1 pr-3 text-xs font-medium text-slate-600 hover:bg-slate-100"
                          >
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full text-[9px] font-bold text-white ${m.avatarColor}`}
                            >
                              {initials(m.learnerName)}
                            </span>
                            {m.learnerName}
                            {m.isLive && <span className="text-emerald-600">·Live</span>}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {individualItems.length > 0 && (
            <div className="rounded-2xl bg-white p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <User size={18} className="text-sky-500" />
                Individual &amp; Coding Assignments
              </h2>
              <div className="mt-4 flex flex-col gap-3">
                {individualItems.map((item) => {
                  const hasAi = item.aiSuggestedScores.length > 0;
                  const aiTotal = item.aiSuggestedScores.reduce((s, x) => s + x.points, 0);
                  const maxTotal = item.rubric.reduce((s, c) => s + c.maxPoints, 0);
                  const TypeIcon = typeIcon[item.assignmentType];
                  return (
                    <div
                      key={item.key}
                      className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 p-4"
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${item.avatarColor}`}
                      >
                        {initials(item.learnerName)}
                      </span>
                      <div className="flex-1">
                        <Link
                          to={`/trainer/courses/${courseId}/learners/${item.learnerId}`}
                          className="text-sm font-semibold text-slate-900 hover:text-sky-600 hover:underline"
                        >
                          {item.learnerName}
                        </Link>
                        {item.isLive && (
                          <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                            Live
                          </span>
                        )}
                        <p className="flex items-center gap-1.5 text-xs text-slate-400">
                          <TypeIcon size={11} />
                          {item.assignmentTitle}
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                            {submissionFormatShort[item.submissionFormat]}
                          </span>
                        </p>
                      </div>
                      {hasAi ? (
                        <span className="flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                          <Sparkles size={13} />
                          AI: {aiTotal}/{maxTotal}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
                          Needs manual grading
                        </span>
                      )}
                      {hasAi && (
                        <button
                          onClick={() => aiGradeOne(item)}
                          className="flex items-center gap-1.5 rounded-xl border border-sky-200 px-4 py-2 text-sm font-medium text-sky-700 hover:bg-sky-50"
                        >
                          <Zap size={14} />
                          AI Grade
                        </button>
                      )}
                      <button
                        onClick={() => setActive({ mode: "single", item })}
                        className="rounded-xl bg-[#12294f] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                      >
                        Review &amp; Grade
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {gradingTarget && (
        <DetailModal
          title={active?.mode === "group" ? "Review Group Submission" : "Review Submission"}
          subtitle="Accept the AI-suggested grade or adjust any criterion before finalizing."
          onClose={() => setActive(null)}
        >
          <GradingPanel target={gradingTarget} onFinalize={handleFinalize} />
        </DetailModal>
      )}
    </Shell>
  );
}
