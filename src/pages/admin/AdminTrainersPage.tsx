import { BookOpen } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import AssignmentMatrixEditor from "../../components/admin/AssignmentMatrixEditor";
import { useAdmin } from "../../context/AdminContext";
import { useCourseContent } from "../../context/CourseContentContext";
import { trainers } from "../../data/trainers";
import { trainer as liveTrainer } from "../../data/trainer";

export default function AdminTrainersPage() {
  const { courseTrainerAssignments, assignTrainerToCourse, unassignTrainerFromCourse } = useAdmin();
  const { courses } = useCourseContent();

  const courseList = Object.values(courses);

  const rows = trainers.map((t) => ({
    id: t.id,
    label: t.name,
    sublabel: t.id === liveTrainer.id ? "Live in Trainer portal" : "Admin-assigned only",
  }));
  const columns = courseList.map((c) => ({ id: c.id, label: c.title }));

  function isAssigned(trainerId: string, courseId: string) {
    return (courseTrainerAssignments[courseId] ?? []).includes(trainerId);
  }

  function assignedCoursesFor(trainerId: string) {
    return courseList.filter((c) => isAssigned(trainerId, c.id));
  }

  function toggle(trainerId: string, courseId: string) {
    if (isAssigned(trainerId, courseId)) unassignTrainerFromCourse(courseId, trainerId);
    else assignTrainerToCourse(courseId, trainerId);
  }

  return (
    <Shell>
      <PageHeader title="Trainers" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Trainers" }]} />

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {trainers.map((t) => {
          const assigned = assignedCoursesFor(t.id);
          const isLive = t.id === liveTrainer.id;
          return (
            <div key={t.id} className="flex flex-col gap-4 rounded-2xl bg-white p-6">
              <div className="flex items-center gap-4">
                <img src={t.avatar} alt={t.name} className="h-14 w-14 shrink-0 rounded-full object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-slate-900">{t.name}</p>
                    {isLive && (
                      <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                        Live
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">{t.title}</p>
                </div>
                <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  <BookOpen size={12} />
                  {assigned.length}
                </span>
              </div>

              <div className="border-t border-slate-100 pt-3">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Assigned Courses</p>
                {assigned.length === 0 ? (
                  <p className="text-xs text-slate-400">No courses assigned yet.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {assigned.map((c) => (
                      <span key={c.id} className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                        {c.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Course Assignments</h2>
        <p className="mt-1 text-sm text-slate-500">
          Assign trainers to the courses they own. Only {liveTrainer.name} currently has a live Trainer portal
          view in this phase — assigning other trainers here is bookkeeping for future rollout.
        </p>
        <div className="mt-4">
          <AssignmentMatrixEditor rows={rows} columns={columns} isAssigned={isAssigned} onToggle={toggle} />
        </div>
      </div>
    </Shell>
  );
}
