import { Link } from "react-router-dom";
import { BookOpen, ClipboardList, FileBadge, ArrowRight, Layers } from "lucide-react";
import type { CourseDetail } from "../data/courses";
import { getProgramsForCourse } from "../data/programs";
import { getLearningPlanByCourseId, totalLessonCount } from "../data/learning";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { enrollmentStatusLabel } from "../lib/statusLabels";
import { getCourseCompetencyLevel, getCourseBadgeIds, competencyLevelStyles } from "../lib/gamification";
import { deliveryFormatLabel, deliveryFormatIcon, deliveryFormatTone } from "../lib/deliveryFormat";
import BadgeIconStrip from "./BadgeIconStrip";

const CTA_LABEL: Record<string, string> = {
  under_review: "View Status",
  approved: "View Status",
  enrolled: "Start Learning",
  in_progress: "Continue Learning",
  completed: "Get Certificate",
  certified: "View Certificate",
};

export default function CourseCard({ course }: { course: CourseDetail }) {
  const { statuses } = useEnrollment();
  const { courseProgressPercent, submissions, assessmentResults, outcomeAchievement } = useLearningProgress();

  const status = statuses[course.id];
  const isDone = status === "completed" || status === "certified";
  const progressPercent = isDone ? 100 : status ? courseProgressPercent(course.id) : 0;
  const competencyLevel = status ? getCourseCompetencyLevel(course.id, outcomeAchievement()) : "Not Started";
  const badgeIds = status
    ? getCourseBadgeIds(course.id, { status, submissions, assessmentResults, outcomeAchievement: outcomeAchievement() })
    : [];

  const coursePrograms = getProgramsForCourse(course.id);
  const plan = getLearningPlanByCourseId(course.id);
  const lessonCount = plan ? totalLessonCount(plan) : course.lessons;
  const assessmentCount = plan ? plan.assignments.length + 1 : 1; // +1 for the final assessment
  const DeliveryIcon = deliveryFormatIcon[course.deliveryFormat];

  return (
    <div className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white">
      <Link to={`/courses/${course.id}`} className="relative block h-44 w-full">
        <img
          src={course.image}
          alt={course.title}
          className="h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
          {course.category}
        </span>
        {course.credits != null && (
          <span className="absolute right-3 top-3 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-500">
            {course.credits} credits
          </span>
        )}
        <span
          className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${deliveryFormatTone[course.deliveryFormat]}`}
        >
          <DeliveryIcon size={13} />
          {deliveryFormatLabel[course.deliveryFormat]}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <Link to={`/courses/${course.id}`}>
          <h3 className="text-[17px] font-semibold text-slate-900 hover:underline">
            {course.title}
          </h3>
        </Link>

        {coursePrograms.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {coursePrograms.map((program) => (
              <Link
                key={program.id}
                to={`/programs/${program.id}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-100"
              >
                <Layers size={12} />
                {program.title}
              </Link>
            ))}
          </div>
        )}

        {status ? (
          <>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                {enrollmentStatusLabel[status]}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${competencyLevelStyles[competencyLevel]}`}
              >
                {competencyLevel}
              </span>
            </div>

            <div className="mt-3 flex items-center gap-3">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${progressPercent}%` }} />
              </div>
              <span className="text-xs text-slate-400">{progressPercent}%</span>
            </div>

            <div className="mt-4 flex flex-1 items-end justify-between">
              <BadgeIconStrip badgeIds={badgeIds} />
              <Link
                to={`/courses/${course.id}`}
                className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                {CTA_LABEL[status]}
                <ArrowRight size={14} />
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mt-4 flex flex-wrap gap-2">
              <Pill icon={<BookOpen size={13} />} label={`${lessonCount} lessons`} tone="green" />
              <Pill icon={<ClipboardList size={13} />} label={`${assessmentCount} assessments`} tone="violet" />
              <Pill icon={<FileBadge size={13} />} label={course.certificateEarned} tone="amber" />
            </div>

            <div className="mt-auto flex items-center justify-between pt-5">
              <span className="text-base font-semibold text-slate-900">{course.price}</span>
              <Link
                to={`/courses/${course.id}`}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                {course.isFree ? "Enroll For Free" : "Enroll Now"}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Pill({
  icon,
  label,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  tone: "green" | "violet" | "slate" | "amber";
}) {
  const tones = {
    green: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
    slate: "bg-slate-100 text-slate-500",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${tones[tone]}`}
    >
      {icon}
      {label}
    </span>
  );
}
