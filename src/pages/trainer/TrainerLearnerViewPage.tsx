import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Mail, GraduationCap, Flag, BookOpenCheck, Medal, Eye } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useEnrollment } from "../../context/EnrollmentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useCourseContent } from "../../context/CourseContentContext";
import { getRosterLearnerById, initials } from "../../data/roster";
import { getCourseById } from "../../data/courses";
import { standaloneAssessments } from "../../data/assessments";

const ONGOING_STATUSES = new Set(["under_review", "approved", "enrolled", "in_progress"]);
const DONE_STATUSES = new Set(["completed", "certified"]);

const finalizedByLabel: Record<string, string> = {
  "ai-accepted": "AI Accepted",
  "trainer-adjusted": "Trainer Adjusted",
  "admin-override": "Admin Override",
};

function formatDate(iso?: string): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" });
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <div className="mt-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
        {value}
      </div>
    </div>
  );
}

function progressPillClass(percent: number): string {
  if (percent >= 100) return "bg-emerald-50 text-emerald-600";
  if (percent > 0) return "bg-amber-50 text-amber-700";
  return "bg-slate-100 text-slate-500";
}

function progressPillLabel(percent: number): string {
  if (percent >= 100) return "Completed";
  if (percent > 0) return "In Progress";
  return "Not Started";
}

function StatTiles({
  tiles,
}: {
  tiles: { label: string; value: string; Icon: typeof Flag; bg: string; color: string }[];
}) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
      {tiles.map((tile) => (
        <div key={tile.label} className="rounded-2xl bg-white px-6 py-6">
          <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${tile.bg}`}>
            <tile.Icon size={20} className={tile.color} />
          </div>
          <p className="text-3xl font-semibold text-slate-900">{tile.value}</p>
          <p className="mt-1 text-sm text-slate-400">{tile.label}</p>
        </div>
      ))}
    </div>
  );
}

function Tabs({ tabs, active, onChange }: { tabs: string[]; active: string; onChange: (tab: string) => void }) {
  return (
    <div className="flex flex-wrap gap-6 border-b border-slate-100">
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          className={`pb-3 text-sm ${
            active === tab ? "border-b-2 border-slate-900 font-semibold text-slate-900" : "text-slate-400"
          }`}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}

/**
 * View-only student detail for the Trainer portal, mirroring the Admin learner detail layout.
 * Reached via the course-wise browse flow (My Courses → course → student). No grading controls —
 * grading lives in the Grading Queue.
 */
export default function TrainerLearnerViewPage() {
  const { courseId, learnerId } = useParams();
  const [activeTab, setActiveTab] = useState("Personal Details");

  const { statuses, standaloneCertifications } = useEnrollment();
  const { courseProgressPercent, submissions } = useLearningProgress();
  const { rosterSubmissions, rosterProgressPercent } = useTrainer();
  const { courses, getPlan } = useCourseContent();

  const learner = learnerId ? getRosterLearnerById(learnerId) : undefined;
  const course = courseId ? getCourseById(courseId) : undefined;

  if (!learner) {
    return <Navigate to={courseId ? `/trainer/courses/${courseId}` : "/trainer/courses"} replace />;
  }

  const courseList = Object.values(courses);
  const isLive = Boolean(learner.isLiveLearner);

  const percentFor = (cid: string): number =>
    isLive ? courseProgressPercent(cid) : rosterProgressPercent[learner.id]?.[cid] ?? 0;

  const ongoingCourses = isLive
    ? courseList.filter((c) => ONGOING_STATUSES.has(statuses[c.id] ?? "")).length
    : learner.enrolledCourseIds.filter((cid) => {
        const p = percentFor(cid);
        return p > 0 && p < 100;
      }).length;

  const certifiedCourseIds = isLive
    ? courseList.filter((c) => statuses[c.id] === "certified").map((c) => c.id)
    : learner.enrolledCourseIds.filter((cid) => percentFor(cid) >= 100);

  const certifiedStandaloneIds = isLive ? Array.from(standaloneCertifications) : [];
  const certificatesEarned = certifiedCourseIds.length + certifiedStandaloneIds.length;

  const creditsEarned = isLive
    ? courseList.filter((c) => DONE_STATUSES.has(statuses[c.id] ?? "")).reduce((s, c) => s + c.credits, 0)
    : certifiedCourseIds.reduce((s, cid) => s + (courses[cid]?.credits ?? 0), 0);

  const tiles = [
    { label: "Ongoing Courses", value: String(ongoingCourses).padStart(2, "0"), Icon: Flag, bg: "bg-rose-50", color: "text-rose-500" },
    { label: "Credits Earned", value: String(creditsEarned), Icon: BookOpenCheck, bg: "bg-emerald-50", color: "text-emerald-500" },
    { label: "Certificates Earned", value: String(certificatesEarned).padStart(2, "0"), Icon: Medal, bg: "bg-indigo-50", color: "text-indigo-500" },
  ];

  const tabs = ["Personal Details", "Submission History", "Certificates"];

  interface Row {
    key: string;
    courseTitle: string;
    assignmentTitle: string;
    totalScore: number;
    maxScore: number;
    finalizedBy?: string;
    submittedAt?: string;
  }
  const gradedRows: Row[] = (() => {
    const rows: Row[] = [];
    if (isLive) {
      Object.entries(submissions).forEach(([key, sub]) => {
        if (sub.status !== "graded" || sub.totalScore == null || sub.maxScore == null) return;
        const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
        if (!assignment) return;
        rows.push({
          key,
          courseTitle: courses[sub.courseId]?.title ?? sub.courseId,
          assignmentTitle: assignment.title,
          totalScore: sub.totalScore,
          maxScore: sub.maxScore,
          finalizedBy: sub.finalizedBy,
          submittedAt: sub.submittedAt,
        });
      });
    } else {
      Object.values(rosterSubmissions).forEach((sub) => {
        if (sub.learnerId !== learner.id) return;
        if (sub.status !== "graded" || sub.totalScore == null || sub.maxScore == null) return;
        const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
        if (!assignment) return;
        rows.push({
          key: `${sub.learnerId}:${sub.courseId}:${sub.assignmentId}`,
          courseTitle: courses[sub.courseId]?.title ?? sub.courseId,
          assignmentTitle: assignment.title,
          totalScore: sub.totalScore,
          maxScore: sub.maxScore,
          finalizedBy: sub.finalizedBy,
          submittedAt: sub.submittedAt,
        });
      });
    }
    return rows.sort((a, b) => (b.submittedAt ?? "").localeCompare(a.submittedAt ?? ""));
  })();

  return (
    <Shell>
      <PageHeader
        title={learner.name}
        breadcrumbs={[
          { label: "Trainer", to: "/trainer" },
          { label: "My Courses", to: "/trainer/courses" },
          ...(course ? [{ label: course.title, to: `/trainer/courses/${courseId}` }] : []),
          { label: learner.name },
        ]}
      />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-6">
        <span
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${learner.avatarColor}`}
        >
          {initials(learner.name)}
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-lg font-semibold text-slate-900">{learner.name}</p>
            <span className="flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-medium text-sky-700">
              <GraduationCap size={12} />
              Learner
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-400">
            <Mail size={13} />
            {learner.email}
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-500">
          <Eye size={12} />
          View only
        </span>
      </div>

      <StatTiles tiles={tiles} />

      <div className="rounded-2xl bg-white p-6">
        <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

        <div className="pt-6">
          {activeTab === "Personal Details" && (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Full Name" value={learner.name} />
                <Field label="Role" value="Learner" />
                <Field label="Email" value={learner.email} />
                <Field label="User ID" value={learner.id} />
              </div>

              <div className="border-t border-slate-100 pt-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Enrolled Courses</h3>
                <div className="mt-3 flex flex-col gap-2">
                  {learner.enrolledCourseIds.map((cid) => {
                    const c = courses[cid];
                    if (!c) return null;
                    const percent = percentFor(cid);
                    const current = cid === courseId;
                    return (
                      <div
                        key={cid}
                        className={`flex flex-wrap items-center gap-3 rounded-xl border p-4 ${
                          current ? "border-sky-200 bg-sky-50/40" : "border-slate-100"
                        }`}
                      >
                        <div className="min-w-[160px] flex-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {c.title}
                            {current && (
                              <span className="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                                This course
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400">{c.category}</p>
                        </div>
                        <div className="h-1.5 w-32 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-xs text-slate-400">{percent}%</span>
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${progressPillClass(percent)}`}>
                          {progressPillLabel(percent)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === "Submission History" &&
            (gradedRows.length === 0 ? (
              <p className="text-sm text-slate-400">No graded submissions yet for this learner.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {gradedRows.map((row) => (
                  <div key={row.key} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                    <div className="min-w-[160px] flex-1">
                      <p className="text-sm font-semibold text-slate-800">{row.assignmentTitle}</p>
                      <p className="text-xs text-slate-400">
                        {row.courseTitle} · {formatDate(row.submittedAt)}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {row.totalScore}/{row.maxScore}
                    </span>
                    {row.finalizedBy && (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                        {finalizedByLabel[row.finalizedBy] ?? row.finalizedBy}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ))}

          {activeTab === "Certificates" &&
            (certificatesEarned === 0 ? (
              <p className="text-sm text-slate-400">No certificates earned yet.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {certifiedCourseIds.map((cid) => {
                  const c = courses[cid];
                  if (!c) return null;
                  return (
                    <div key={cid} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                        <Medal size={18} />
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{c.title}</p>
                        <p className="text-xs text-slate-400">
                          {c.category} · {c.credits} credits
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
                        Certified
                      </span>
                    </div>
                  );
                })}
                {certifiedStandaloneIds.map((id) => {
                  const assessment = standaloneAssessments.find((a) => a.id === id);
                  if (!assessment) return null;
                  return (
                    <div key={id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                        <Medal size={18} />
                      </span>
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{assessment.title}</p>
                        <p className="text-xs text-slate-400">{assessment.category} · Standalone assessment</p>
                      </div>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
                        Certified
                      </span>
                    </div>
                  );
                })}
              </div>
            ))}
        </div>
      </div>
    </Shell>
  );
}
