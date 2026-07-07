import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { trainer } from "../../data/trainer";
import { getCourseById } from "../../data/courses";
import { useCourseContent } from "../../context/CourseContentContext";

export default function TrainerCoursesPage() {
  const { getPlan } = useCourseContent();

  return (
    <Shell>
      <PageHeader title="My Courses" breadcrumbs={[{ label: "Trainer", to: "/trainer" }, { label: "My Courses" }]} />
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {trainer.assignedCourseIds.map((courseId) => {
          const course = getCourseById(courseId);
          const plan = getPlan(courseId);
          if (!course) return null;
          return (
            <Link
              key={courseId}
              to={`/trainer/courses/${courseId}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white hover:bg-slate-50"
            >
              <img src={course.image} alt={course.title} className="h-32 w-full object-cover" />
              <div className="flex flex-1 flex-col p-5">
                <span className="text-xs font-medium text-slate-400">{course.category}</span>
                <h3 className="mt-1 text-[15px] font-semibold text-slate-900">{course.title}</h3>
                <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                  <span>{plan?.modules.length ?? 0} modules</span>
                  <span>·</span>
                  <span>{plan?.assignments.length ?? 0} assignments</span>
                </div>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-sky-600">
                  Manage course
                  <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}
