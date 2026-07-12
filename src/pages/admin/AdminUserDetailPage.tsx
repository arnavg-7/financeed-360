import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import {
  Mail,
  GraduationCap,
  Presentation,
  Flag,
  BookOpenCheck,
  Medal,
  BookOpen,
  ClipboardCheck,
  Users,
  UserCheck,
} from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import CourseMultiSelect from "../../components/admin/CourseMultiSelect";
import { useEnrollment } from "../../context/EnrollmentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useCourseContent } from "../../context/CourseContentContext";
import { useAdmin } from "../../context/AdminContext";
import { useTrainerGradingItems } from "../../hooks/useTrainerGradingItems";
import { getRosterLearnerById, initials, roster } from "../../data/roster";
import { getTrainerById } from "../../data/trainers";
import { trainer as liveTrainer } from "../../data/trainer";
import { standaloneAssessments } from "../../data/assessments";
import { deliveryFormatLabel, deliveryFormatIcon, deliveryFormatTone } from "../../lib/deliveryFormat";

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

export default function AdminUserDetailPage() {
  const { userId } = useParams();
  const [activeTab, setActiveTab] = useState("Personal Details");

  const { statuses, standaloneCertifications } = useEnrollment();
  const { courseProgressPercent, submissions } = useLearningProgress();
  const { rosterSubmissions, rosterProgressPercent } = useTrainer();
  const { courses, getPlan } = useCourseContent();
  const gradingItems = useTrainerGradingItems();
  const { courseTrainerAssignments, assignTrainerToCourse, unassignTrainerFromCourse } = useAdmin();

  const learner = userId ? getRosterLearnerById(userId) : undefined;
  const trainerProfile = !learner && userId ? getTrainerById(userId) : undefined;

  if (!learner && !trainerProfile) {
    return <Navigate to="/admin/users" replace />;
  }

  const courseList = Object.values(courses);

  if (learner) {
    const isLive = Boolean(learner.isLiveLearner);

    function percentFor(cid: string): number {
      return isLive ? courseProgressPercent(cid) : rosterProgressPercent[learner!.id]?.[cid] ?? 0;
    }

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

    const gradedRows = (() => {
      interface Row {
        key: string;
        courseTitle: string;
        assignmentTitle: string;
        totalScore: number;
        maxScore: number;
        finalizedBy?: string;
        submittedAt?: string;
      }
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
          if (sub.learnerId !== learner!.id) return;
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
          breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Users", to: "/admin/users" }, { label: learner.name }]}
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
          <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">Active</span>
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
                      const course = courses[cid];
                      if (!course) return null;
                      const percent = percentFor(cid);
                      return (
                        <div key={cid} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                          <div className="min-w-[160px] flex-1">
                            <p className="text-sm font-semibold text-slate-800">{course.title}</p>
                            <p className="text-xs text-slate-400">{course.category}</p>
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
                    const course = courses[cid];
                    if (!course) return null;
                    return (
                      <div key={cid} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-500">
                          <Medal size={18} />
                        </span>
                        <div className="flex-1">
                          <p className="text-sm font-semibold text-slate-900">{course.title}</p>
                          <p className="text-xs text-slate-400">
                            {course.category} · {course.credits} credits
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

  const t = trainerProfile!;
  const assignedIds = courseList.filter((c) => (courseTrainerAssignments[c.id] ?? []).includes(t.id)).map((c) => c.id);
  const backlog = gradingItems.filter((item) => assignedIds.includes(item.courseId));
  const learnersReached = roster.filter((l) => l.enrolledCourseIds.some((cid) => assignedIds.includes(cid))).length;

  function toggleCourseAssignment(courseId: string) {
    if (assignedIds.includes(courseId)) unassignTrainerFromCourse(courseId, t.id);
    else assignTrainerToCourse(courseId, t.id);
  }

  const trainerTiles = [
    { label: "Assigned Courses", value: String(assignedIds.length).padStart(2, "0"), Icon: BookOpen, bg: "bg-sky-50", color: "text-sky-500" },
    { label: "Grading Backlog", value: String(backlog.length).padStart(2, "0"), Icon: ClipboardCheck, bg: "bg-amber-50", color: "text-amber-600" },
    { label: "Learners Reached", value: String(learnersReached).padStart(2, "0"), Icon: Users, bg: "bg-violet-50", color: "text-violet-500" },
  ];

  const trainerTabs = ["Personal Details", "Grading Queue"];

  return (
    <Shell>
      <PageHeader
        title={t.name}
        breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Users", to: "/admin/users" }, { label: t.name }]}
      />

      <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-6">
        <img src={t.avatar} alt={t.name} className="h-16 w-16 shrink-0 rounded-full object-cover" />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <p className="text-lg font-semibold text-slate-900">{t.name}</p>
            <span className="flex items-center gap-1 rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-600">
              <Presentation size={12} />
              Trainer
            </span>
          </div>
          <p className="mt-0.5 text-sm text-slate-400">{t.title}</p>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-600">Active</span>
      </div>

      <StatTiles tiles={trainerTiles} />

      <div className="rounded-2xl bg-white p-6">
        <Tabs tabs={trainerTabs} active={activeTab} onChange={setActiveTab} />

        <div className="pt-6">
          {activeTab === "Personal Details" && (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
                <Field label="Full Name" value={t.name} />
                <Field label="Role" value="Trainer" />
                <Field label="Title" value={t.title} />
                <Field label="User ID" value={t.id} />
              </div>

              <div className="border-t border-slate-100 pt-6">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">Assigned Courses</h3>
                <p className="mt-1 text-xs text-slate-400">Choose which courses this trainer teaches.</p>
                <CourseMultiSelect
                  className="mt-3 max-w-md"
                  options={courseList.map((c) => ({ id: c.id, label: c.title, sublabel: c.category }))}
                  selectedIds={assignedIds}
                  onToggle={toggleCourseAssignment}
                />

                {assignedIds.length > 0 && (
                  <div className="mt-5 flex flex-col gap-3">
                    {assignedIds.map((cid) => {
                      const course = courses[cid];
                      if (!course) return null;
                      const otherTrainers = (courseTrainerAssignments[cid] ?? [])
                        .filter((id) => id !== t.id)
                        .map((id) => getTrainerById(id))
                        .filter((tr): tr is NonNullable<typeof tr> => Boolean(tr));
                      const enrolledCount = roster.filter((l) => l.enrolledCourseIds.includes(cid)).length;
                      const pendingCount = gradingItems.filter((item) => item.courseId === cid).length;
                      const DeliveryIcon = deliveryFormatIcon[course.deliveryFormat];

                      return (
                        <div key={cid} className="flex flex-col gap-3 rounded-xl border border-slate-100 p-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">{course.title}</p>
                              <p className="text-xs text-slate-400">
                                {course.category} · {course.credits} credits
                              </p>
                            </div>
                            <span
                              className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${deliveryFormatTone[course.deliveryFormat]}`}
                            >
                              <DeliveryIcon size={12} />
                              {deliveryFormatLabel[course.deliveryFormat]}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            {otherTrainers.length === 0 ? (
                              <span className="flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
                                <UserCheck size={12} />
                                Sole trainer
                              </span>
                            ) : (
                              <>
                                <span className="flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
                                  <Users size={12} />
                                  Shared with {otherTrainers.length} other{otherTrainers.length === 1 ? "" : "s"}
                                </span>
                                {otherTrainers.map((ot) => (
                                  <span
                                    key={ot.id}
                                    className="flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600"
                                  >
                                    {ot.name}
                                    {ot.id === liveTrainer.id && (
                                      <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                                        Live
                                      </span>
                                    )}
                                  </span>
                                ))}
                              </>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                            <span className="flex items-center gap-1.5">
                              <Users size={13} className="text-slate-400" />
                              {enrolledCount} learner{enrolledCount === 1 ? "" : "s"} enrolled
                            </span>
                            <span className="flex items-center gap-1.5">
                              <ClipboardCheck size={13} className="text-slate-400" />
                              {pendingCount} pending review
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === "Grading Queue" &&
            (backlog.length === 0 ? (
              <p className="text-sm text-slate-400">No submissions awaiting review for this trainer's courses.</p>
            ) : (
              <div className="flex flex-col gap-2">
                {backlog.map((item) => (
                  <div key={item.key} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                    <div className="min-w-[160px] flex-1">
                      <p className="text-sm font-semibold text-slate-800">{item.assignmentTitle}</p>
                      <p className="text-xs text-slate-400">
                        {item.courseTitle} · {item.learnerName} · {formatDate(item.submittedAt)}
                      </p>
                    </div>
                    <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      Awaiting Review
                    </span>
                  </div>
                ))}
              </div>
            ))}
        </div>
      </div>
    </Shell>
  );
}
