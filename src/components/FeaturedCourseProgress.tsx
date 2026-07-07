import { Link } from "react-router-dom";
import { BookOpen, ClipboardList, FileBadge, ArrowRight } from "lucide-react";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { courses } from "../data/courses";
import { enrollmentStatusLabel } from "../lib/statusLabels";

const PRIORITY = ["in_progress", "enrolled", "approved", "under_review", "completed", "certified"];

export default function FeaturedCourseProgress() {
  const { statuses } = useEnrollment();
  const { courseProgressPercent, isFinalAssessmentUnlocked } = useLearningProgress();

  const featured = courses
    .filter((course) => Boolean(statuses[course.id]))
    .sort((a, b) => PRIORITY.indexOf(statuses[a.id]!) - PRIORITY.indexOf(statuses[b.id]!))[0];

  if (!featured) {
    return (
      <div className="flex w-64 shrink-0 flex-col items-center justify-center gap-3 rounded-2xl bg-white p-5 text-center">
        <p className="text-sm text-slate-500">Enroll in a course to track your progress here.</p>
        <Link to="/courses" className="flex items-center gap-1.5 text-sm font-medium text-sky-600">
          Browse Courses
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const status = statuses[featured.id]!;
  const isInProgress = status === "in_progress";
  const isDone = status === "completed" || status === "certified";

  const rows = [
    { label: "Course", value: isDone ? "Completed" : enrollmentStatusLabel[status], Icon: BookOpen },
    {
      label: "Assessments",
      value: isDone
        ? "Completed"
        : isInProgress
          ? isFinalAssessmentUnlocked(featured.id)
            ? "Available"
            : "Locked"
          : "Pending",
      Icon: ClipboardList,
    },
    { label: "Certification", value: status === "certified" ? "Granted" : "Not Granted", Icon: FileBadge },
  ];

  const overallStatus = isDone ? "Complete" : `${courseProgressPercent(featured.id)}% Complete`;

  return (
    <Link
      to={`/courses/${featured.id}`}
      className="flex w-64 shrink-0 flex-col overflow-hidden rounded-2xl bg-white hover:bg-slate-50"
    >
      <img src={featured.image} alt={featured.title} className="h-32 w-full object-cover" />
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[15px] font-semibold text-slate-900">{featured.title}</h3>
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
        <div className="mt-5 flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3">
          <span className="text-sm font-medium text-amber-700">Overall Status</span>
          <span className="text-xs font-semibold text-amber-700">{overallStatus}</span>
        </div>
      </div>
    </Link>
  );
}
