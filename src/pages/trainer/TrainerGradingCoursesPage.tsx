import { Link } from "react-router-dom";
import { ClipboardCheck, ArrowRight, Users, User } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useTrainerGradingItems } from "../../hooks/useTrainerGradingItems";
import { getCourseById } from "../../data/courses";
import { trainer } from "../../data/trainer";

export default function TrainerGradingCoursesPage() {
  const items = useTrainerGradingItems();

  const courseCards = trainer.assignedCourseIds
    .map((courseId) => {
      const course = getCourseById(courseId);
      const pending = items.filter((i) => i.courseId === courseId);
      const individualPending = pending.filter((i) => i.assignmentType !== "group").length;
      const groupPending = pending.filter((i) => i.assignmentType === "group").length;
      return { courseId, course, total: pending.length, individualPending, groupPending };
    })
    .filter((c) => c.course)
    .sort((a, b) => b.total - a.total);

  const totalPending = items.length;

  return (
    <Shell>
      <PageHeader title="Grading Queue" breadcrumbs={[{ label: "Trainer", to: "/trainer" }, { label: "Grading Queue" }]} />

      <div className="flex items-center gap-3 rounded-2xl bg-white p-6">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-50 text-sky-600">
          <ClipboardCheck size={20} />
        </span>
        <div>
          <p className="text-2xl font-semibold text-slate-900">{totalPending}</p>
          <p className="text-sm text-slate-400">Submissions awaiting your review, across all courses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {courseCards.map(({ courseId, course, total, individualPending, groupPending }) => (
          <Link
            key={courseId}
            to={`/trainer/grading/${courseId}`}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white hover:bg-slate-50"
          >
            <img src={course!.image} alt={course!.title} className="h-32 w-full object-cover" />
            <div className="flex flex-1 flex-col p-5">
              <span className="text-xs font-medium text-slate-400">{course!.category}</span>
              <h3 className="mt-1 text-[15px] font-semibold text-slate-900">{course!.title}</h3>

              <div className="mt-3 flex flex-wrap gap-2">
                {individualPending > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                    <User size={12} />
                    {individualPending} individual
                  </span>
                )}
                {groupPending > 0 && (
                  <span className="flex items-center gap-1.5 rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
                    <Users size={12} />
                    {groupPending} group
                  </span>
                )}
                {total === 0 && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-600">
                    All caught up
                  </span>
                )}
              </div>

              <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-sky-600">
                {total > 0 ? `Grade ${total} submission${total === 1 ? "" : "s"}` : "View queue"}
                <ArrowRight size={14} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Shell>
  );
}
