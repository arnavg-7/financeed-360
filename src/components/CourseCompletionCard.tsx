import { BookOpen, ClipboardList, FileBadge, Info, Lock } from "lucide-react";
import type { CourseDetail } from "../data/courses";
import type { EnrollmentStatus } from "../context/EnrollmentContext";
import { competencyLevelStyles, type CompetencyLevel } from "../lib/gamification";
import BadgeIconStrip from "./BadgeIconStrip";

interface CourseCompletionCardProps {
  course: CourseDetail;
  status: EnrollmentStatus;
  progressPercent: number;
  totalLessons: number;
  completedLessons: number;
  isFinalAssessmentUnlocked: boolean;
  competencyLevel: CompetencyLevel;
  badgeIds: string[];
  onStartNow: () => void;
  onContinueLearning: () => void;
  onTakeAssessment: () => void;
  onDownloadCertificate: () => void;
  onViewCertificate: () => void;
}

export default function CourseCompletionCard({
  course,
  status,
  progressPercent,
  totalLessons,
  completedLessons,
  isFinalAssessmentUnlocked,
  competencyLevel,
  badgeIds,
  onStartNow,
  onContinueLearning,
  onTakeAssessment,
  onDownloadCertificate,
  onViewCertificate,
}: CourseCompletionCardProps) {
  const isEnrolled = status === "enrolled";
  const isInProgress = status === "in_progress";
  const isCertified = status === "certified";

  const lessonsLabel = isEnrolled
    ? "In Progress"
    : isInProgress
      ? `${completedLessons}/${totalLessons} Lessons`
      : "Completed";
  const assessmentsLabel = isEnrolled
    ? "Pending"
    : isInProgress
      ? isFinalAssessmentUnlocked
        ? "Available"
        : "Locked"
      : "Completed";
  const certification = isEnrolled || isInProgress ? "Not Granted" : "Granted";

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 items-center gap-5">
        <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl">
          <img src={course.image} alt={course.title} className="h-full w-full object-cover" />
          <span className="absolute left-2 top-2 rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] font-medium text-white">
            {course.category}
          </span>
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">{course.title}</h2>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${competencyLevelStyles[competencyLevel]}`}
            >
              {competencyLevel}
            </span>
            <BadgeIconStrip badgeIds={badgeIds} />
          </div>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:gap-10">
            <StatusRow icon={<BookOpen size={15} />} label="Lessons" value={lessonsLabel} />
            <StatusRow
              icon={<ClipboardList size={15} />}
              label="Assessments"
              value={assessmentsLabel}
              danger={isInProgress && !isFinalAssessmentUnlocked}
              tooltip={
                isInProgress && !isFinalAssessmentUnlocked
                  ? "Complete all lessons to unlock the final assessment"
                  : undefined
              }
            />
            <StatusRow icon={<FileBadge size={15} />} label="Certification" value={certification} />
          </div>

          {isInProgress && (
            <div className="mt-3 max-w-xs">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-[#12294f] transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isEnrolled && (
          <button
            onClick={onStartNow}
            className="rounded-xl bg-[#12294f] px-5 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Start Now
          </button>
        )}

        {isInProgress && (
          <>
            <button
              onClick={onContinueLearning}
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {progressPercent === 100 ? "Review Lessons" : "Continue Learning"}
            </button>
            <button
              onClick={onTakeAssessment}
              disabled={!isFinalAssessmentUnlocked}
              className="flex items-center gap-2 rounded-xl bg-[#12294f] px-5 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
            >
              {!isFinalAssessmentUnlocked && <Lock size={14} />}
              Take Assessment
            </button>
          </>
        )}

        {!isEnrolled && !isInProgress && (
          <>
            {isCertified && (
              <button
                onClick={onDownloadCertificate}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Download Certificate
              </button>
            )}
            <button
              onClick={isCertified ? onViewCertificate : onDownloadCertificate}
              className="rounded-xl bg-[#12294f] px-5 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
            >
              {isCertified ? "View Certificate" : "Download Certificate"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function StatusRow({
  icon,
  label,
  value,
  danger,
  tooltip,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  danger?: boolean;
  tooltip?: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="flex items-center gap-2 text-slate-500">
        {icon}
        {label}
      </span>
      <span className={`font-semibold ${danger ? "text-rose-500" : "text-slate-800"}`}>{value}</span>
      {tooltip && (
        <span className="group relative flex">
          <Info size={14} className="text-rose-500" />
          <span className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 w-56 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-normal text-slate-600 opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
            {tooltip}
          </span>
        </span>
      )}
    </div>
  );
}
