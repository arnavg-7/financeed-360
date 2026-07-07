import { useMemo } from "react";
import { useParams, Navigate } from "react-router-dom";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useCourseContent } from "../../context/CourseContentContext";
import { useTrainer } from "../../context/TrainerContext";
import { getCourseById } from "../../data/courses";
import { computeCourseEffectiveness } from "../../lib/adminAnalytics";

export default function AssignmentAnalyticsPage() {
  const { courseId } = useParams();
  const { getPlan } = useCourseContent();
  const { roster, rosterSubmissions, rosterProgressPercent } = useTrainer();

  const course = courseId ? getCourseById(courseId) : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  const stats = useMemo(() => {
    if (!courseId || !plan) return null;
    const row = computeCourseEffectiveness(courseId, plan, roster, rosterSubmissions, rosterProgressPercent);
    if (!row) return null;
    const maxBucket = Math.max(1, ...row.scoreDistributionBuckets.map((b) => b.count));
    return { ...row, buckets: row.scoreDistributionBuckets, maxBucket };
  }, [courseId, plan, roster, rosterSubmissions, rosterProgressPercent]);

  if (!course || !plan || !courseId || !stats) {
    return <Navigate to="/trainer/courses" replace />;
  }

  const tiles = [
    { label: "Enrolled learners", value: stats.enrolledCount },
    { label: "Avg. progress", value: `${stats.avgProgress}%` },
    { label: "Submissions", value: stats.submissionCount },
    { label: "Awaiting grading", value: stats.pendingCount },
  ];

  return (
    <Shell>
      <PageHeader
        title="Assignment Analytics"
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "My Courses", to: "/trainer/courses" },
          { label: course.title, to: `/trainer/courses/${courseId}` },
          { label: "Analytics" },
        ]}
      />

      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl bg-white px-6 py-5">
            <p className="text-3xl font-semibold text-slate-900">{t.value}</p>
            <p className="mt-1 text-sm text-slate-400">{t.label}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Score Distribution</h2>
        <p className="mt-1 text-sm text-slate-500">Graded submissions across all assignments in this course.</p>
        {stats.gradedCount === 0 ? (
          <p className="mt-4 text-sm text-slate-400">No graded submissions yet.</p>
        ) : (
          <div className="mt-6 flex items-end gap-6" style={{ height: 180 }}>
            {stats.buckets.map((b) => (
              <div key={b.label} className="flex flex-1 flex-col items-center justify-end gap-2">
                <span className="text-sm font-semibold text-slate-700">{b.count}</span>
                <div
                  className="w-full rounded-t-lg bg-[#12294f]"
                  style={{ height: `${(b.count / stats.maxBucket) * 140}px`, minHeight: b.count > 0 ? 8 : 2 }}
                />
                <span className="text-xs text-slate-400">{b.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
