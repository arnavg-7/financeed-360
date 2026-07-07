import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, ClipboardList, FileBadge } from "lucide-react";
import { useEnrollment, type EnrollmentStatus } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { courses, type CourseDetail } from "../data/courses";
import { enrollmentStatusLabel } from "../lib/statusLabels";

const PRIORITY = ["in_progress", "enrolled", "approved", "under_review", "completed", "certified"];

export default function MyCoursesSection() {
  const { statuses } = useEnrollment();

  const myCourses = courses
    .filter((course) => Boolean(statuses[course.id]))
    .sort((a, b) => PRIORITY.indexOf(statuses[a.id]!) - PRIORITY.indexOf(statuses[b.id]!));

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = myCourses.find((course) => course.id === selectedId) ?? myCourses[0] ?? null;

  return (
    <div className="flex min-h-0 flex-1 overflow-hidden rounded-2xl bg-white">
      <div className="flex min-w-0 flex-1 flex-col p-6">
        <h2 className="mb-4 shrink-0 text-lg font-semibold text-slate-900">My Courses</h2>
        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          {myCourses.length === 0 ? (
            <p className="text-sm text-slate-400">You haven't enrolled in any courses yet.</p>
          ) : (
            <div className="flex flex-col gap-3">
              {myCourses.map((course) => (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedId(course.id)}
                  className={`rounded-xl px-4 py-3 text-left hover:bg-slate-50 ${
                    selected?.id === course.id ? "border border-sky-400" : ""
                  }`}
                >
                  <p className="truncate text-sm font-medium text-slate-800">{course.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{enrollmentStatusLabel[statuses[course.id]!]}</p>
                </button>
              ))}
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

      <div className="w-64 shrink-0 border-l border-slate-200">
        {selected ? (
          <CourseProgressCard course={selected} status={statuses[selected.id]!} />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 p-5 text-center">
            <p className="text-sm text-slate-500">Enroll in a course to track your progress here.</p>
            <Link to="/courses" className="flex items-center gap-1.5 text-sm font-medium text-sky-600">
              Browse Courses
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function CourseProgressCard({ course, status }: { course: CourseDetail; status: EnrollmentStatus }) {
  const { courseProgressPercent, isFinalAssessmentUnlocked } = useLearningProgress();

  const isInProgress = status === "in_progress";
  const isDone = status === "completed" || status === "certified";

  const rows = [
    { label: "Course", value: isDone ? "Completed" : enrollmentStatusLabel[status], Icon: BookOpen },
    {
      label: "Assessments",
      value: isDone
        ? "Completed"
        : isInProgress
          ? isFinalAssessmentUnlocked(course.id)
            ? "Available"
            : "Locked"
          : "Pending",
      Icon: ClipboardList,
    },
    { label: "Certification", value: status === "certified" ? "Granted" : "Not Granted", Icon: FileBadge },
  ];

  const overallStatus = isDone ? "Complete" : `${courseProgressPercent(course.id)}% Complete`;

  return (
    <Link to={`/courses/${course.id}`} className="flex h-full flex-col overflow-y-auto p-5 hover:bg-slate-50">
      <img src={course.image} alt={course.title} className="h-32 w-full shrink-0 rounded-xl object-cover" />
      <h3 className="mt-4 text-[15px] font-semibold text-slate-900">{course.title}</h3>
      <div className="mt-4 flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-slate-500">
              <row.Icon size={15} />
              {row.label}
            </span>
            <span className="text-xs font-medium text-slate-700">{row.value}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3">
        <span className="text-sm font-medium text-amber-700">Overall Status</span>
        <span className="text-xs font-semibold text-amber-700">{overallStatus}</span>
      </div>
    </Link>
  );
}
