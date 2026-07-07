import { Flag, BookOpenCheck, Medal, Flame } from "lucide-react";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { courses } from "../data/courses";

const ONGOING_STATUSES = new Set(["under_review", "approved", "enrolled", "in_progress"]);
const DONE_STATUSES = new Set(["completed", "certified"]);

export default function StatsRow() {
  const { statuses, standaloneCertifications } = useEnrollment();
  const { currentStreak } = useLearningProgress();

  const ongoingCourses = courses.filter((course) => ONGOING_STATUSES.has(statuses[course.id] ?? "")).length;
  const creditsEarned = courses
    .filter((course) => DONE_STATUSES.has(statuses[course.id] ?? ""))
    .reduce((sum, course) => sum + course.credits, 0);
  const certificatesEarned =
    courses.filter((course) => statuses[course.id] === "certified").length + standaloneCertifications.size;

  const stats = [
    { id: "ongoing", label: "Ongoing Courses", value: String(ongoingCourses).padStart(2, "0"), Icon: Flag, bg: "bg-rose-50", color: "text-rose-500" },
    { id: "credits", label: "Credits Earned", value: String(creditsEarned), Icon: BookOpenCheck, bg: "bg-emerald-50", color: "text-emerald-500" },
    { id: "certificates", label: "Certificates Earned", value: String(certificatesEarned).padStart(2, "0"), Icon: Medal, bg: "bg-indigo-50", color: "text-indigo-500" },
    { id: "streak", label: "Day Streak", value: String(currentStreak).padStart(2, "0"), Icon: Flame, bg: "bg-amber-50", color: "text-amber-500" },
  ];

  return (
    <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.id} className="rounded-2xl bg-white px-6 py-6">
          <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${stat.bg}`}>
            <stat.Icon size={20} className={stat.color} />
          </div>
          <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
          <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
