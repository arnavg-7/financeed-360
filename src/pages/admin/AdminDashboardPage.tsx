import { Link } from "react-router-dom";
import {
  GraduationCap,
  BookOpen,
  Users,
  ClipboardCheck,
  ShieldAlert,
  ArrowRight,
  BookPlus,
  SlidersHorizontal,
  BarChart3,
} from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { admin } from "../../data/admin";
import { roster } from "../../data/roster";
import { trainers } from "../../data/trainers";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { useTrainerGradingItems } from "../../hooks/useTrainerGradingItems";
import { computeGradingBacklog, computeIntegrityCases } from "../../lib/adminAnalytics";

export default function AdminDashboardPage() {
  const { courses, programs, getPlan } = useCourseContent();
  const { submissions } = useLearningProgress();
  const { rosterSubmissions, rosterProgressPercent } = useTrainer();
  const { settings } = useAdminSettings();
  const gradingItems = useTrainerGradingItems();

  const backlog = computeGradingBacklog(gradingItems);
  const integrityCases = computeIntegrityCases(submissions, rosterSubmissions, getPlan, settings.integritySimilarityThreshold);
  const pendingIntegrityCases = integrityCases.filter((c) => c.status === "pending");

  const atRiskLearners = roster
    .map((l) => {
      const progresses = Object.values(rosterProgressPercent[l.id] ?? {});
      const avg = progresses.length > 0 ? Math.round(progresses.reduce((s, p) => s + p, 0) / progresses.length) : null;
      return { learner: l, avg };
    })
    .filter((x): x is { learner: (typeof roster)[number]; avg: number } => x.avg != null && x.avg > 0 && x.avg < 35)
    .sort((a, b) => a.avg - b.avg);

  const tiles = [
    { label: "Programs", value: Object.keys(programs).length, Icon: GraduationCap, bg: "bg-indigo-50", color: "text-indigo-500" },
    { label: "Courses", value: Object.keys(courses).length, Icon: BookOpen, bg: "bg-sky-50", color: "text-sky-500" },
    { label: "Learners", value: roster.length, Icon: Users, bg: "bg-emerald-50", color: "text-emerald-500" },
    { label: "Trainers", value: trainers.length, Icon: Users, bg: "bg-violet-50", color: "text-violet-500" },
  ];

  return (
    <Shell>
      <PageHeader title={`Welcome, ${admin.name}`} breadcrumbs={[{ label: "Administrator" }]} />

      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-white px-6 py-6">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${t.bg}`}>
              <t.Icon size={20} className={t.color} />
            </div>
            <p className="text-3xl font-semibold text-slate-900">{t.value}</p>
            <p className="mt-1 text-sm text-slate-400">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Grading Workload</h2>
            <Link to="/trainer/grading" className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline">
              Grading queue
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 p-4">
            <ClipboardCheck size={18} className="text-amber-600" />
            <p className="text-sm text-amber-800">
              <span className="font-semibold">{backlog.totalPending}</span> submission
              {backlog.totalPending === 1 ? "" : "s"} awaiting grading platform-wide
              {backlog.oldestPendingDaysAgo > 0 && <> · oldest is {backlog.oldestPendingDaysAgo}d old</>}.
            </p>
          </div>
          {Object.keys(backlog.byCourse).length > 0 && (
            <div className="mt-3 flex flex-col gap-1.5">
              {Object.entries(backlog.byCourse).map(([title, count]) => (
                <div key={title} className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">{title}</span>
                  <span className="font-medium text-slate-900">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Integrity Alerts</h2>
            <Link to="/admin/integrity" className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline">
              All cases
              <ArrowRight size={14} />
            </Link>
          </div>
          {pendingIntegrityCases.length === 0 ? (
            <p className="mt-4 text-sm text-slate-400">No pending submissions above the integrity threshold.</p>
          ) : (
            <div className="mt-4 flex flex-col gap-2">
              {pendingIntegrityCases.slice(0, 4).map((c) => (
                <div key={c.key} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                    <ShieldAlert size={14} />
                  </span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-slate-800">{c.learnerName}</p>
                    <p className="text-xs text-slate-400">{c.assignmentTitle}</p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                    {c.similarityScore}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {atRiskLearners.length > 0 && (
        <div className="rounded-2xl bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Learners At Risk (below 35% progress)</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {atRiskLearners.map(({ learner, avg }) => (
              <Link
                key={learner.id}
                to={`/trainer/learners/${learner.id}`}
                className="flex items-center gap-2 rounded-full border border-rose-100 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-100"
              >
                {learner.name} · {avg}%
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Quick Actions</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Link
            to="/admin/courses"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <BookPlus size={16} />
            New Course
          </Link>
          <Link
            to="/admin/grading-policy"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <SlidersHorizontal size={16} />
            Grading Policy
          </Link>
          <Link
            to="/admin/analytics"
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <BarChart3 size={16} />
            Platform Analytics
          </Link>
        </div>
      </div>
    </Shell>
  );
}
