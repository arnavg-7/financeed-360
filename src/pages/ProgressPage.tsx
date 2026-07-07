import { useState } from "react";
import { Link } from "react-router-dom";
import { Flame, Medal, Award, Target, ChevronRight } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import DetailModal from "../components/DetailModal";
import BadgeGrid from "../components/BadgeGrid";
import EarnedBadgeList from "../components/EarnedBadgeList";
import AchievementTimeline from "../components/AchievementTimeline";
import PeerLeaderboard from "../components/PeerLeaderboard";
import OutcomeBreakdown from "../components/OutcomeBreakdown";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { courses } from "../data/courses";
import { getLiveOutcomes } from "../data/outcomes";
import { badges } from "../data/badges";
import { getLearningPlanByCourseId } from "../data/learning";
import { enrollmentStatusLabel } from "../lib/statusLabels";
import { getCompetencyLevel, competencyLevelStyles } from "../lib/gamification";

type ModalKind = "outcomes" | "badges" | "timeline" | null;

export default function ProgressPage() {
  const { statuses } = useEnrollment();
  const { outcomeAchievement, courseProgressPercent, currentStreak, earnedBadgeIds, notifications } =
    useLearningProgress();
  const [activeModal, setActiveModal] = useState<ModalKind>(null);

  const achievement = outcomeAchievement();
  const liveOutcomes = getLiveOutcomes();
  const achievedOutcomes = liveOutcomes
    .map((outcome) => ({ outcome, stats: achievement[outcome.id] }))
    .filter((entry) => entry.stats && entry.stats.possible > 0);

  const engagedCourses = courses.filter((course) => Boolean(statuses[course.id]));
  const coursesCertified = courses.filter((course) => statuses[course.id] === "certified").length;

  const statTiles = [
    { id: "streak", label: "Day Streak", value: String(currentStreak).padStart(2, "0"), Icon: Flame, bg: "bg-amber-50", color: "text-amber-500" },
    { id: "certificates", label: "Certificates", value: String(coursesCertified).padStart(2, "0"), Icon: Medal, bg: "bg-indigo-50", color: "text-indigo-500" },
    { id: "badges", label: "Badges Earned", value: `${earnedBadgeIds.size}/${badges.length}`, Icon: Award, bg: "bg-sky-50", color: "text-sky-500" },
    { id: "competencies", label: "Competencies Tracked", value: `${achievedOutcomes.length}/${liveOutcomes.length}`, Icon: Target, bg: "bg-emerald-50", color: "text-emerald-500" },
  ];

  return (
    <Shell>
      <PageHeader title="My Progress" />

      <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
        {statTiles.map((stat) => (
          <div key={stat.id} className="rounded-2xl bg-white px-6 py-6">
            <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-full ${stat.bg}`}>
              <stat.Icon size={20} className={stat.color} />
            </div>
            <p className="text-3xl font-semibold text-slate-900">{stat.value}</p>
            <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="flex flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Outcome Achievement</h2>
            {achievedOutcomes.length > 0 && (
              <button
                onClick={() => setActiveModal("outcomes")}
                className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline"
              >
                View All
                <ChevronRight size={14} />
              </button>
            )}
          </div>

          {achievedOutcomes.length === 0 ? (
            <p className="mt-4 flex-1 text-sm text-slate-400">
              Complete lessons, assignments, and assessments to start building your competency profile.
            </p>
          ) : (
            <div className="mt-4 flex flex-col gap-4">
              {achievedOutcomes.slice(0, 4).map(({ outcome, stats }) => {
                const percent = stats ? Math.round((stats.earned / stats.possible) * 100) : 0;
                const level = getCompetencyLevel(stats);
                return (
                  <div key={outcome.id}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{outcome.label}</span>
                      <span className={`rounded-full px-2 py-0.5 font-medium ${competencyLevelStyles[level]}`}>
                        {level}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-sky-500" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Course Progress</h2>

          {engagedCourses.length === 0 ? (
            <p className="mt-4 flex-1 text-sm text-slate-400">
              You haven't enrolled in any courses yet. Visit Courses to get started.
            </p>
          ) : (
            <div className="mt-4 flex max-h-64 flex-col gap-3 overflow-y-auto pr-1">
              {engagedCourses.map((course) => {
                const status = statuses[course.id]!;
                const plan = getLearningPlanByCourseId(course.id);
                const percent = plan ? courseProgressPercent(course.id) : 0;
                return (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 hover:bg-slate-50"
                  >
                    <img
                      src={course.image}
                      alt={course.title}
                      className="h-10 w-14 shrink-0 rounded-lg object-cover"
                    />
                    <div className="flex-1 overflow-hidden">
                      <p className="truncate text-sm font-semibold text-slate-900">{course.title}</p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                          <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-xs text-slate-400">{percent}%</span>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                      {enrollmentStatusLabel[status]}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Achievements</h2>
            <button
              onClick={() => setActiveModal("badges")}
              className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline"
            >
              View All
              <ChevronRight size={14} />
            </button>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {earnedBadgeIds.size} of {badges.length} badges earned so far.
          </p>
          <div className="mt-4 flex flex-1 items-center">
            {earnedBadgeIds.size > 0 ? (
              <EarnedBadgeList badgeIds={Array.from(earnedBadgeIds)} />
            ) : (
              <p className="text-sm text-slate-400">
                Complete milestones to start earning badges — they're yours for good once earned.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">My Achievement Timeline</h2>
            {notifications.length > 0 && (
              <button
                onClick={() => setActiveModal("timeline")}
                className="flex items-center gap-1 text-sm font-medium text-sky-600 hover:underline"
              >
                View Full Timeline
                <ChevronRight size={14} />
              </button>
            )}
          </div>
          <div className="mt-4">
            <AchievementTimeline notifications={notifications.slice(0, 3)} />
          </div>
        </div>

        <div className="flex flex-col rounded-2xl bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Cohort Leaderboard</h2>
          <p className="mt-1 text-sm text-slate-500">See how your certifications compare to your cohort.</p>
          <div className="mt-4">
            <PeerLeaderboard yourCoursesCertified={coursesCertified} />
          </div>
        </div>
      </div>

      {activeModal === "outcomes" && (
        <DetailModal
          title="Outcome Achievement"
          subtitle="Your demonstrated competency across lessons, assignments, and assessments."
          onClose={() => setActiveModal(null)}
        >
          <OutcomeBreakdown achievedOutcomes={achievedOutcomes} />
        </DetailModal>
      )}

      {activeModal === "badges" && (
        <DetailModal
          title="Achievements"
          subtitle="Badges you've earned along the way — once earned, they're yours for good."
          onClose={() => setActiveModal(null)}
        >
          <BadgeGrid earnedBadgeIds={earnedBadgeIds} />
        </DetailModal>
      )}

      {activeModal === "timeline" && (
        <DetailModal title="My Achievement Timeline" onClose={() => setActiveModal(null)}>
          <AchievementTimeline notifications={notifications} />
        </DetailModal>
      )}
    </Shell>
  );
}
