import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Users, ClipboardCheck, AlertTriangle, BookOpen, ArrowRight } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useTrainer } from "../../context/TrainerContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { trainer } from "../../data/trainer";
import { getCourseById } from "../../data/courses";
import { initials } from "../../data/roster";

const AT_RISK_THRESHOLD = 35;

export default function TrainerDashboardPage() {
  const { roster, rosterSubmissions, rosterProgressPercent } = useTrainer();
  const { submissions } = useLearningProgress();

  const data = useMemo(() => {
    const rosterPending = Object.values(rosterSubmissions).filter((s) => s.status === "ai_suggested").length;
    const livePending = Object.values(submissions).filter((s) => s.status === "ai_suggested").length;

    const avgFor = (id: string) => {
      const p = rosterProgressPercent[id] ?? {};
      const vals = Object.values(p);
      return vals.length > 0 ? Math.round(vals.reduce((s, x) => s + x, 0) / vals.length) : 0;
    };

    const atRisk = roster
      .map((l) => ({ learner: l, avg: avgFor(l.id) }))
      .filter((x) => x.avg > 0 && x.avg < AT_RISK_THRESHOLD)
      .sort((a, b) => a.avg - b.avg);

    const overallAvg =
      roster.length > 0 ? Math.round(roster.reduce((s, l) => s + avgFor(l.id), 0) / roster.length) : 0;

    const courseHealth = trainer.assignedCourseIds
      .map((courseId) => {
        const enrolled = roster.filter((l) => l.enrolledCourseIds.includes(courseId));
        const progresses = enrolled
          .map((l) => rosterProgressPercent[l.id]?.[courseId])
          .filter((p): p is number => typeof p === "number");
        const avg =
          progresses.length > 0 ? Math.round(progresses.reduce((s, p) => s + p, 0) / progresses.length) : 0;
        return { courseId, title: getCourseById(courseId)?.title ?? courseId, enrolled: enrolled.length, avg };
      })
      .filter((c) => c.enrolled > 0)
      .sort((a, b) => a.avg - b.avg);

    return { pending: rosterPending + livePending, atRisk, overallAvg, courseHealth };
  }, [roster, rosterSubmissions, submissions, rosterProgressPercent]);

  const stats = [
    { label: "Assigned Courses", value: trainer.assignedCourseIds.length, Icon: BookOpen, bg: "bg-sky-50", color: "text-sky-500" },
    { label: "Total Learners", value: roster.length, Icon: Users, bg: "bg-indigo-50", color: "text-indigo-500" },
    { label: "Awaiting Grading", value: data.pending, Icon: ClipboardCheck, bg: "bg-amber-50", color: "text-amber-500" },
    { label: "Learners At Risk", value: data.atRisk.length, Icon: AlertTriangle, bg: "bg-rose-50", color: "text-rose-500" },
  ];

  return (
    <Shell>
      <PageHeader title={trainer.name} welcome />

      {/* Hero banner — mirrors the student dashboard's gradient hero, teaching-focused. */}
      <div className="relative rounded-2xl bg-gradient-to-r from-[#12294f] via-[#1c3f74] to-[#3f6ea8] px-10 py-9">
        {/* Clipping isolated to this layer only — see HeroBanner.tsx for why overflow-hidden
            can't live on the auto-height content box directly. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
          <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-white/10" />
          <div className="absolute -right-24 bottom-[-60px] h-56 w-56 rounded-full bg-white/10" />
        </div>
        <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-semibold text-white">Guide Your Learners to Success</h1>
            <p className="mt-2 text-[15px] leading-relaxed text-slate-200">
              {data.pending > 0
                ? `You have ${data.pending} submission${data.pending === 1 ? "" : "s"} waiting to be reviewed across your courses.`
                : "You're all caught up on grading. Your learners are averaging " + data.overallAvg + "% course progress."}
            </p>
          </div>
          <Link
            to={data.pending > 0 ? "/trainer/grading" : "/trainer/courses"}
            className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-100"
          >
            {data.pending > 0 ? "Open Grading Queue" : "View My Courses"}
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      <div className="flex flex-col gap-6 xl:flex-row">
        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-white px-6 py-6">
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${stat.bg}`}>
                  <stat.Icon size={20} className={stat.color} />
                </div>
                <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
                <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Course Health</h2>
                <p className="mt-0.5 text-sm text-slate-400">
                  Average learner progress across your courses — {data.overallAvg}% overall.
                </p>
              </div>
              <Link to="/trainer/courses" className="flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900">
                All courses
                <ArrowRight size={14} />
              </Link>
            </div>
            <div className="flex flex-col gap-3">
              {data.courseHealth.map((c) => (
                <Link
                  key={c.courseId}
                  to={`/trainer/courses/${c.courseId}`}
                  className="flex items-center gap-4 rounded-xl border border-slate-100 p-4 transition-colors hover:border-slate-200 hover:bg-slate-50"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sky-50 text-sky-500">
                    <BookOpen size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{c.title}</p>
                    <p className="text-xs text-slate-400">{c.enrolled} learners</p>
                  </div>
                  <div className="flex w-40 shrink-0 items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${c.avg < AT_RISK_THRESHOLD ? "bg-rose-400" : "bg-[#12294f]"}`}
                        style={{ width: `${c.avg}%` }}
                      />
                    </div>
                    <span className="w-9 text-right text-xs font-medium text-slate-500">{c.avg}%</span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar column */}
        <div className="flex w-full shrink-0 flex-col gap-6 xl:w-[340px] 2xl:w-[400px]">
          <div className="rounded-2xl bg-white p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-slate-900">Learners Needing Attention</h2>
              <Link to="/trainer/roster" className="flex shrink-0 items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900">
                Roster
                <ArrowRight size={14} />
              </Link>
            </div>
            {data.atRisk.length === 0 ? (
              <p className="text-sm text-slate-400">No learners below {AT_RISK_THRESHOLD}% progress. 🎉</p>
            ) : (
              <div className="flex max-h-[280px] flex-col gap-2 overflow-y-auto pr-1">
                {data.atRisk.map(({ learner, avg }) => (
                  <Link
                    key={learner.id}
                    to={`/trainer/learners/${learner.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${learner.avatarColor}`}
                    >
                      {initials(learner.name)}
                    </span>
                    <span className="flex-1 truncate text-sm font-medium text-slate-800">{learner.name}</span>
                    <span className="shrink-0 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-500">
                      {avg}%
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-[#12294f] to-[#1c3f74] p-6 text-white">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
              <ClipboardCheck size={20} />
            </div>
            <p className="mt-4 text-3xl font-semibold">{data.pending}</p>
            <p className="mt-1 text-sm text-slate-200">
              Submission{data.pending === 1 ? "" : "s"} awaiting your review across all courses.
            </p>
            <Link
              to="/trainer/grading"
              className="mt-5 flex items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-100"
            >
              Open Grading Queue
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </div>
    </Shell>
  );
}
