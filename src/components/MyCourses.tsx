import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useEnrollment } from "../context/EnrollmentContext";
import { courses } from "../data/courses";
import { enrollmentStatusLabel } from "../lib/statusLabels";

const ACTIVE_FIRST = ["in_progress", "enrolled", "approved", "under_review", "completed", "certified"];

export default function MyCourses() {
  const { statuses } = useEnrollment();

  const myCourses = courses
    .filter((course) => Boolean(statuses[course.id]))
    .sort((a, b) => ACTIVE_FIRST.indexOf(statuses[a.id]!) - ACTIVE_FIRST.indexOf(statuses[b.id]!))
    .slice(0, 4);

  return (
    <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">My Courses</h2>
      <div className="flex flex-1 flex-col gap-3">
        {myCourses.length === 0 ? (
          <p className="text-sm text-slate-400">You haven't enrolled in any courses yet.</p>
        ) : (
          myCourses.map((course, idx) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className={`rounded-xl px-4 py-3 hover:bg-slate-50 ${idx === 0 ? "border border-sky-400" : ""}`}
            >
              <p className="text-sm font-medium text-slate-800">{course.title}</p>
              <p className="mt-1 text-xs text-slate-400">{enrollmentStatusLabel[statuses[course.id]!]}</p>
            </Link>
          ))
        )}
      </div>
      <Link
        to="/courses"
        className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-slate-100 py-3 text-sm font-medium text-slate-700 hover:bg-slate-200"
      >
        View More
        <ArrowRight size={14} />
      </Link>
    </div>
  );
}
