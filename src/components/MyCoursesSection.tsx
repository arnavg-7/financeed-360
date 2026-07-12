import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { courses } from "../data/courses";
import { getLearningPlanByCourseId, totalLessonCount } from "../data/learning";
import { deliveryFormatLabel, deliveryFormatIcon } from "../lib/deliveryFormat";

const PRIORITY = ["in_progress", "enrolled", "approved", "under_review", "completed", "certified"];

export default function MyCoursesSection() {
  const { statuses } = useEnrollment();
  const { courseProgressPercent } = useLearningProgress();

  const myCourses = courses
    .filter((course) => Boolean(statuses[course.id]))
    .sort((a, b) => PRIORITY.indexOf(statuses[a.id]!) - PRIORITY.indexOf(statuses[b.id]!));

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-white p-6">
      <h2 className="mb-4 shrink-0 text-lg font-semibold text-slate-900">My Courses</h2>

      <div className="min-h-0 flex-1 overflow-y-auto pr-1">
        {myCourses.length === 0 ? (
          <p className="text-sm text-slate-400">You haven't enrolled in any courses yet.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {myCourses.map((course) => {
              const status = statuses[course.id]!;
              const isDone = status === "completed" || status === "certified";
              const progress = isDone ? 100 : courseProgressPercent(course.id);
              const plan = getLearningPlanByCourseId(course.id);
              const lessons = plan ? totalLessonCount(plan) : course.lessons;
              const DeliveryIcon = deliveryFormatIcon[course.deliveryFormat];

              return (
                <Link
                  key={course.id}
                  to={`/courses/${course.id}`}
                  className="block rounded-xl border border-slate-100 p-3 transition-colors hover:border-sky-300 hover:bg-slate-50"
                >
                  <div className="flex gap-3">
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-16 w-20 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-slate-800">{course.title}</p>
                        <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-500">
                          {course.credits} credits
                        </span>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                        <span>{course.category}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1">
                          <DeliveryIcon size={11} />
                          {deliveryFormatLabel[course.deliveryFormat]}
                        </span>
                        <span>·</span>
                        <span>{lessons} lessons</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${progress}%` }} />
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-slate-400">{progress}%</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <Link
        to="/courses"
        className="mt-4 flex shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-medium text-slate-700 hover:bg-slate-200"
      >
        View More
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}
