import { useState } from "react";
import { BarChart3, Target, ClipboardList, Sparkles } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { useTrainerGradingItems } from "../../hooks/useTrainerGradingItems";
import {
  computeAllCourseEffectiveness,
  computePlatformOutcomeAchievement,
  computeGradingBacklog,
} from "../../lib/adminAnalytics";
import { getLiveOutcomes } from "../../data/outcomes";
import { competencyLevelStyles } from "../../lib/gamification";

type Tab = "courses" | "outcomes" | "grading";

const TABS: { id: Tab; label: string; Icon: typeof BarChart3 }[] = [
  { id: "courses", label: "Course Effectiveness", Icon: BarChart3 },
  { id: "outcomes", label: "Outcome Achievement", Icon: Target },
  { id: "grading", label: "Grading & AI Usage", Icon: ClipboardList },
];

export default function AdminAnalyticsPage() {
  const [tab, setTab] = useState<Tab>("courses");
  const { courses, getPlan } = useCourseContent();
  const { submissions, assessmentResults } = useLearningProgress();
  const { roster, rosterSubmissions, rosterProgressPercent } = useTrainer();
  const { settings } = useAdminSettings();
  const gradingItems = useTrainerGradingItems();

  const courseList = Object.values(courses);
  const effectiveness = computeAllCourseEffectiveness(
    courseList.map((c) => c.id),
    getPlan,
    roster,
    rosterSubmissions,
    rosterProgressPercent
  );
  const outcomeAchievement = computePlatformOutcomeAchievement(submissions, assessmentResults, rosterSubmissions, getPlan);
  const backlog = computeGradingBacklog(gradingItems);

  const allSubs = [...Object.values(submissions), ...Object.values(rosterSubmissions)];
  const gradedSubs = allSubs.filter((s) => s.status === "graded");
  const aiAcceptedCount = gradedSubs.filter((s) => s.finalizedBy === "ai-accepted").length;
  const trainerAdjustedCount = gradedSubs.filter((s) => s.finalizedBy === "trainer-adjusted").length;
  const adminOverrideCount = gradedSubs.filter((s) => s.finalizedBy === "admin-override").length;

  return (
    <Shell>
      <PageHeader title="Analytics" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Analytics" }]} />

      <div className="flex flex-wrap gap-2 rounded-2xl bg-white p-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors ${
                active ? "bg-[#12294f] text-white" : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              <t.Icon size={15} />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === "courses" && (
        <div className="rounded-2xl bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Course Effectiveness</h2>
          <p className="mt-1 text-sm text-slate-500">
            Same computation the Trainer's per-course analytics page uses — numbers always match.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {effectiveness.map((row) => {
              const course = courses[row.courseId];
              return (
                <div key={row.courseId} className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 p-4">
                  <div className="min-w-[180px] flex-1">
                    <p className="text-sm font-semibold text-slate-900">{course?.title ?? row.courseId}</p>
                    <p className="text-xs text-slate-400">{row.enrolledCount} enrolled · {row.avgProgress}% avg. progress</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                    {row.submissionCount} submissions
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">
                    {row.gradedCount} graded
                  </span>
                  <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
                    {row.pendingCount} pending
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "outcomes" && (
        <div className="rounded-2xl bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Outcome Achievement</h2>
          <p className="mt-1 text-sm text-slate-500">Aggregated mastery across the live learner and the roster.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {getLiveOutcomes().map((outcome) => {
              const stat = outcomeAchievement.find((o) => o.outcomeId === outcome.id);
              const level = stat?.competencyLevel ?? "Not Started";
              return (
                <span key={outcome.id} className={`rounded-full px-3 py-1.5 text-xs font-medium ${competencyLevelStyles[level]}`}>
                  {outcome.label}: {level}
                  {stat && stat.possible > 0 && (
                    <span className="ml-1 opacity-70">
                      ({stat.earned}/{stat.possible})
                    </span>
                  )}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {tab === "grading" && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-3xl font-semibold text-slate-900">{backlog.totalPending}</p>
              <p className="mt-1 text-sm text-slate-400">Awaiting grading, platform-wide</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-3xl font-semibold text-slate-900">{backlog.oldestPendingDaysAgo}d</p>
              <p className="mt-1 text-sm text-slate-400">Oldest pending submission</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-3xl font-semibold text-slate-900">{aiAcceptedCount}</p>
              <p className="mt-1 text-sm text-slate-400">Graded via AI acceptance</p>
            </div>
            <div className="rounded-2xl bg-white px-6 py-5">
              <p className="text-3xl font-semibold text-slate-900">{adminOverrideCount}</p>
              <p className="mt-1 text-sm text-slate-400">Admin grade overrides</p>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <Sparkles size={18} className="text-sky-500" />
              Grading Mix
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              AI-assisted grading is currently{" "}
              <span className="font-medium">{settings.aiGradingEnabled ? "enabled" : "disabled"}</span> platform-wide.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700">
                AI-accepted: {aiAcceptedCount}
              </span>
              <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                Trainer-adjusted: {trainerAdjustedCount}
              </span>
              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700">
                Admin-overridden: {adminOverrideCount}
              </span>
            </div>

            {Object.keys(backlog.byCourse).length > 0 && (
              <div className="mt-5 border-t border-slate-100 pt-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Backlog by course</h3>
                <div className="mt-3 flex flex-col gap-1.5">
                  {Object.entries(backlog.byCourse).map(([title, count]) => (
                    <div key={title} className="flex items-center justify-between text-sm">
                      <span className="text-slate-600">{title}</span>
                      <span className="font-medium text-slate-900">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </Shell>
  );
}
