import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, ClipboardEdit, Search } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import AssignmentMatrixEditor from "../../components/admin/AssignmentMatrixEditor";
import GradeOverridePanel from "../../components/admin/GradeOverridePanel";
import AuditTrailList from "../../components/admin/AuditTrailList";
import { useAdmin } from "../../context/AdminContext";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress, type RubricScore } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { getCourseById } from "../../data/courses";
import { roster, initials } from "../../data/roster";
import { trainers } from "../../data/trainers";

type UnifiedUser = {
  id: string;
  name: string;
  role: "Learner" | "Trainer";
  detail: string;
  avatarColor?: string;
  avatar?: string;
};

interface GradedRow {
  key: string;
  scope: "live" | "roster";
  courseId: string;
  assignmentId: string;
  courseTitle: string;
  assignmentTitle: string;
  rubric: import("../../data/learning").RubricCriterion[];
  scores: RubricScore[];
  totalScore: number;
  maxScore: number;
  finalizedBy?: string;
}

export default function AdminUsersPage() {
  const { learnerCourseAssignments, assignLearnerToCourse, unassignLearnerFromCourse, gradeAuditLog, adminOverrideGrade } =
    useAdmin();
  const { courses, getPlan } = useCourseContent();
  const { submissions } = useLearningProgress();
  const { rosterSubmissions } = useTrainer();
  const [managingLearnerId, setManagingLearnerId] = useState<string | null>(null);
  const [gradesLearnerId, setGradesLearnerId] = useState<string | null>(null);
  const [overridingKey, setOverridingKey] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<"All" | "Learner" | "Trainer">("All");
  const [search, setSearch] = useState("");

  const courseList = Object.values(courses);

  const allUsers: UnifiedUser[] = [
    ...roster.map((l) => ({
      id: l.id,
      name: l.name,
      role: "Learner" as const,
      detail: l.email,
      avatarColor: l.avatarColor,
    })),
    ...trainers.map((t) => ({
      id: t.id,
      name: t.name,
      role: "Trainer" as const,
      detail: t.title,
      avatar: t.avatar,
    })),
  ];

  const query = search.trim().toLowerCase();
  const users = allUsers.filter((u) => {
    if (roleFilter !== "All" && u.role !== roleFilter) return false;
    if (query && !u.name.toLowerCase().includes(query) && !u.detail.toLowerCase().includes(query)) return false;
    return true;
  });

  const managingLearner = roster.find((l) => l.id === managingLearnerId);
  const gradesLearner = roster.find((l) => l.id === gradesLearnerId);

  function gradedRowsFor(learner: NonNullable<typeof gradesLearner>): GradedRow[] {
    const rows: GradedRow[] = [];
    if (learner.isLiveLearner) {
      Object.entries(submissions).forEach(([key, sub]) => {
        if (sub.status !== "graded" || !sub.scores || sub.totalScore == null || sub.maxScore == null) return;
        const plan = getPlan(sub.courseId);
        const assignment = plan?.assignments.find((a) => a.id === sub.assignmentId);
        if (!assignment) return;
        rows.push({
          key,
          scope: "live",
          courseId: sub.courseId,
          assignmentId: sub.assignmentId,
          courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
          assignmentTitle: assignment.title,
          rubric: assignment.rubric,
          scores: sub.scores,
          totalScore: sub.totalScore,
          maxScore: sub.maxScore,
          finalizedBy: sub.finalizedBy,
        });
      });
    } else {
      Object.entries(rosterSubmissions).forEach(([key, sub]) => {
        if (sub.learnerId !== learner.id) return;
        if (sub.status !== "graded" || !sub.scores || sub.totalScore == null || sub.maxScore == null) return;
        const plan = getPlan(sub.courseId);
        const assignment = plan?.assignments.find((a) => a.id === sub.assignmentId);
        if (!assignment) return;
        rows.push({
          key,
          scope: "roster",
          courseId: sub.courseId,
          assignmentId: sub.assignmentId,
          courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
          assignmentTitle: assignment.title,
          rubric: assignment.rubric,
          scores: sub.scores,
          totalScore: sub.totalScore,
          maxScore: sub.maxScore,
          finalizedBy: sub.finalizedBy,
        });
      });
    }
    return rows;
  }

  return (
    <Shell>
      <PageHeader title="Users" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Users" }]} />

      <div className="rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">All Users ({users.length})</h2>
          <p className="text-xs text-slate-400">
            Manages course assignment, not access control — this app has no real authentication.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:max-w-xs">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email…"
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-4 text-sm text-slate-700 outline-none focus:border-slate-400"
            />
          </div>
          <div className="flex rounded-xl bg-slate-100 p-1">
            {(["All", "Learner", "Trainer"] as const).map((role) => {
              const active = roleFilter === role;
              return (
                <button
                  key={role}
                  onClick={() => setRoleFilter(role)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {role}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {users.length === 0 && (
            <p className="py-6 text-center text-sm text-slate-400">No users match your search.</p>
          )}
          {users.map((user) => (
            <div key={user.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
              <Link
                to={`/admin/users/${user.id}`}
                className="-m-1 flex min-w-[160px] flex-1 items-center gap-3 rounded-lg p-1 hover:bg-slate-50"
              >
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                ) : (
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${user.avatarColor}`}
                  >
                    {initials(user.name)}
                  </span>
                )}
                <div className="min-w-[160px] flex-1">
                  <p className="text-sm font-semibold text-slate-900">{user.name}</p>
                  <p className="text-xs text-slate-400">{user.detail}</p>
                </div>
              </Link>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  user.role === "Trainer" ? "bg-violet-50 text-violet-600" : "bg-sky-50 text-sky-700"
                }`}
              >
                {user.role}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">Active</span>
              {user.role === "Learner" && (
                <>
                  <button
                    onClick={() => setManagingLearnerId(user.id)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil size={14} />
                    Manage Courses
                  </button>
                  <button
                    onClick={() => setGradesLearnerId(user.id)}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <ClipboardEdit size={14} />
                    Grades
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {managingLearner && (
        <DetailModal
          title={`Course Assignment — ${managingLearner.name}`}
          subtitle="Toggle which courses this learner is enrolled in."
          onClose={() => setManagingLearnerId(null)}
        >
          <AssignmentMatrixEditor
            rows={[{ id: managingLearner.id, label: managingLearner.name }]}
            columns={courseList.map((c) => ({ id: c.id, label: c.title }))}
            isAssigned={(_, courseId) => (learnerCourseAssignments[managingLearner.id] ?? []).includes(courseId)}
            onToggle={(_, courseId) => {
              const assigned = (learnerCourseAssignments[managingLearner.id] ?? []).includes(courseId);
              if (assigned) unassignLearnerFromCourse(managingLearner.id, courseId);
              else assignLearnerToCourse(managingLearner.id, courseId);
            }}
          />
        </DetailModal>
      )}

      {gradesLearner && (
        <DetailModal
          title={`Grades — ${gradesLearner.name}`}
          subtitle="Override a finalized grade with a reason. Every override is recorded below, permanently."
          onClose={() => {
            setGradesLearnerId(null);
            setOverridingKey(null);
          }}
        >
          <div className="flex flex-col gap-4">
            {gradedRowsFor(gradesLearner).length === 0 ? (
              <p className="text-sm text-slate-400">No finalized grades yet for this learner.</p>
            ) : (
              gradedRowsFor(gradesLearner).map((row) => (
                <div key={row.key} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{row.assignmentTitle}</p>
                      <p className="text-xs text-slate-400">{row.courseTitle}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold text-slate-900">
                        {row.totalScore}/{row.maxScore}
                      </span>
                      <button
                        onClick={() => setOverridingKey(overridingKey === row.key ? null : row.key)}
                        className="flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100"
                      >
                        <ClipboardEdit size={13} />
                        Override
                      </button>
                    </div>
                  </div>

                  {overridingKey === row.key && (
                    <GradeOverridePanel
                      rubric={row.rubric}
                      currentScores={row.scores}
                      onCancel={() => setOverridingKey(null)}
                      onSave={(scores, reason) => {
                        adminOverrideGrade(
                          row.scope,
                          { learnerId: gradesLearner.id, courseId: row.courseId, assignmentId: row.assignmentId },
                          scores,
                          reason || undefined
                        );
                        setOverridingKey(null);
                      }}
                    />
                  )}

                  <div className="mt-3 border-t border-slate-100 pt-3">
                    <AuditTrailList
                      entries={gradeAuditLog.filter(
                        (e) =>
                          e.learnerId === gradesLearner.id &&
                          e.courseId === row.courseId &&
                          e.assignmentId === row.assignmentId
                      )}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
