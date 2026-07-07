import type { EnrollmentStatus } from "../context/EnrollmentContext";
import type { AssignmentSubmission, AssessmentResult } from "../context/LearningProgressContext";
import { courses, getCourseById, getCourseAssessmentQuestions } from "../data/courses";
import { getLearningPlanByCourseId } from "../data/learning";
import { getLivePrograms } from "../data/programs";

export type CompetencyLevel = "Not Started" | "Novice" | "Developing" | "Proficient" | "Expert";

export function getCompetencyLevel(stat?: { earned: number; possible: number }): CompetencyLevel {
  if (!stat || stat.possible === 0) return "Not Started";
  const percent = (stat.earned / stat.possible) * 100;
  if (percent >= 75) return "Expert";
  if (percent >= 50) return "Proficient";
  if (percent >= 25) return "Developing";
  return "Novice";
}

export const competencyLevelStyles: Record<CompetencyLevel, string> = {
  "Not Started": "bg-slate-100 text-slate-500",
  Novice: "bg-slate-100 text-slate-600",
  Developing: "bg-sky-50 text-sky-600",
  Proficient: "bg-emerald-50 text-emerald-600",
  Expert: "bg-indigo-50 text-indigo-600",
};

export function getCourseOutcomeIds(courseId: string): string[] {
  const course = getCourseById(courseId);
  const plan = getLearningPlanByCourseId(courseId);
  if (!course) return [];
  return Array.from(
    new Set([
      ...(plan?.modules.flatMap((m) => m.lessons.flatMap((l) => l.outcomeIds)) ?? []),
      ...(plan?.assignments.flatMap((a) => a.outcomeIds) ?? []),
      ...getCourseAssessmentQuestions(courseId).flatMap((q) => q.outcomeIds ?? []),
    ])
  );
}

export function getCompetencyLevelForOutcomeIds(
  outcomeIds: string[],
  outcomeAchievement: Record<string, { earned: number; possible: number }>
): CompetencyLevel {
  if (outcomeIds.length === 0) return "Not Started";
  let earned = 0;
  let possible = 0;
  outcomeIds.forEach((id) => {
    const stat = outcomeAchievement[id];
    if (stat) {
      earned += stat.earned;
      possible += stat.possible;
    }
  });
  return getCompetencyLevel(possible > 0 ? { earned, possible } : undefined);
}

export function getCourseCompetencyLevel(
  courseId: string,
  outcomeAchievement: Record<string, { earned: number; possible: number }>
): CompetencyLevel {
  return getCompetencyLevelForOutcomeIds(getCourseOutcomeIds(courseId), outcomeAchievement);
}

export function computeOutcomeAchievement(
  assessmentResults: Record<string, AssessmentResult>,
  submissions: Record<string, AssignmentSubmission>
): Record<string, { earned: number; possible: number }> {
  const result: Record<string, { earned: number; possible: number }> = {};
  const add = (id: string, earned: number, possible: number) => {
    if (!result[id]) result[id] = { earned: 0, possible: 0 };
    result[id].earned += earned;
    result[id].possible += possible;
  };

  Object.values(assessmentResults).forEach((assessmentResult) => {
    Object.entries(assessmentResult.scoreByOutcome).forEach(([outcomeId, { correct, total }]) => {
      add(outcomeId, correct, total);
    });
  });

  Object.values(submissions).forEach((submission) => {
    if (submission.status !== "graded" || submission.totalScore == null || submission.maxScore == null) return;
    const plan = getLearningPlanByCourseId(submission.courseId);
    const assignment = plan?.assignments.find((a) => a.id === submission.assignmentId);
    if (!assignment) return;
    assignment.outcomeIds.forEach((outcomeId) => {
      add(outcomeId, submission.totalScore!, submission.maxScore!);
    });
  });

  return result;
}

export interface CourseBadgeContext {
  status?: EnrollmentStatus;
  submissions: Record<string, AssignmentSubmission>;
  assessmentResults: Record<string, AssessmentResult>;
  outcomeAchievement: Record<string, { earned: number; possible: number }>;
}

/** Badges directly attributable to a single course, for display on course/certificate cards. */
export function getCourseBadgeIds(courseId: string, ctx: CourseBadgeContext): string[] {
  const result: string[] = [];

  if (ctx.status === "certified") result.push("first-certification");

  const assessmentResult = ctx.assessmentResults[courseId];
  if (assessmentResult && assessmentResult.overallTotal > 0 && assessmentResult.overallScore === assessmentResult.overallTotal) {
    result.push("precision-analyst");
  }

  const plan = getLearningPlanByCourseId(courseId);
  const gradedGroupAssignment = plan?.assignments.some(
    (assignment) =>
      assignment.type === "group" && ctx.submissions[`${courseId}:${assignment.id}`]?.status === "graded"
  );
  if (gradedGroupAssignment) result.push("collaborator");

  const outcomeIds = getCourseOutcomeIds(courseId);
  const masteredCourse =
    outcomeIds.length > 0 &&
    outcomeIds.every((id) => {
      const level = getCompetencyLevel(ctx.outcomeAchievement[id]);
      return level === "Proficient" || level === "Expert";
    });
  if (masteredCourse) result.push("course-mastery");

  return result;
}

/** Badges attributable to a standalone (non-course) assessment result, keyed as `standalone:<id>`. */
export function getStandaloneAssessmentBadgeIds(
  resultKey: string,
  assessmentResults: Record<string, AssessmentResult>
): string[] {
  const result = assessmentResults[resultKey];
  if (result && result.overallTotal > 0 && result.overallScore === result.overallTotal) {
    return ["precision-analyst"];
  }
  return [];
}

const STORAGE_KEY = "financeed360.gamification";

export interface GamificationStorage {
  currentStreak: number;
  longestStreak: number;
  lastActiveDateISO: string | null;
  earnedBadgeIds: string[];
}

const DEFAULT_STATE: GamificationStorage = {
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDateISO: null,
  earnedBadgeIds: [],
};

export function loadGamificationState(): GamificationStorage {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw) as Partial<GamificationStorage>;
    return {
      currentStreak: parsed.currentStreak ?? 0,
      longestStreak: parsed.longestStreak ?? 0,
      lastActiveDateISO: parsed.lastActiveDateISO ?? null,
      earnedBadgeIds: parsed.earnedBadgeIds ?? [],
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveGamificationState(state: GamificationStorage): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage failures (e.g. private browsing quota)
  }
}

function toDayKey(iso: string): string {
  return iso.slice(0, 10);
}

export function computeUpdatedStreak(
  lastActiveDateISO: string | null,
  currentStreak: number,
  longestStreak: number
): { currentStreak: number; longestStreak: number; lastActiveDateISO: string } {
  const todayISO = new Date().toISOString();
  const todayKey = toDayKey(todayISO);

  if (lastActiveDateISO && toDayKey(lastActiveDateISO) === todayKey) {
    return { currentStreak, longestStreak, lastActiveDateISO };
  }

  let nextStreak = 1;
  if (lastActiveDateISO) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    if (toDayKey(lastActiveDateISO) === toDayKey(yesterday.toISOString())) {
      nextStreak = currentStreak + 1;
    }
  }

  return {
    currentStreak: nextStreak,
    longestStreak: Math.max(longestStreak, nextStreak),
    lastActiveDateISO: todayISO,
  };
}

export interface BadgeEvalContext {
  statuses: Record<string, EnrollmentStatus>;
  standaloneCertifications: Set<string>;
  submissions: Record<string, AssignmentSubmission>;
  assessmentResults: Record<string, AssessmentResult>;
  outcomeAchievement: Record<string, { earned: number; possible: number }>;
  currentStreak: number;
}

export function computeQualifyingBadgeIds(ctx: BadgeEvalContext): Set<string> {
  const qualifying = new Set<string>();

  const certifiedCourses = courses.filter((c) => ctx.statuses[c.id] === "certified");
  const certifiedCount = certifiedCourses.length;

  if (certifiedCount >= 1) qualifying.add("first-certification");
  if (certifiedCount >= 3) qualifying.add("portfolio-builder");

  const certifiedCategories = new Set(certifiedCourses.map((c) => c.category));
  if (certifiedCategories.size >= 3) qualifying.add("cross-disciplinary");

  const certifiedOrCompletedIds = new Set(
    courses.filter((c) => ctx.statuses[c.id] === "certified" || ctx.statuses[c.id] === "completed").map((c) => c.id)
  );
  const graduatedAProgram = getLivePrograms().some((program) =>
    program.courseIds.every((courseId) => certifiedOrCompletedIds.has(courseId))
  );
  if (graduatedAProgram) qualifying.add("program-graduate");

  const perfectScore = Object.values(ctx.assessmentResults).some(
    (result) => result.overallTotal > 0 && result.overallScore === result.overallTotal
  );
  if (perfectScore) qualifying.add("precision-analyst");

  const gradedGroupAssignment = Object.values(ctx.submissions).some((submission) => {
    if (submission.status !== "graded") return false;
    const plan = getLearningPlanByCourseId(submission.courseId);
    const assignment = plan?.assignments.find((a) => a.id === submission.assignmentId);
    return assignment?.type === "group";
  });
  if (gradedGroupAssignment) qualifying.add("collaborator");

  if (ctx.currentStreak >= 3) qualifying.add("streak-3");
  if (ctx.currentStreak >= 7) qualifying.add("streak-7");

  const reachedExpert = Object.values(ctx.outcomeAchievement).some(
    (stat) => getCompetencyLevel(stat) === "Expert"
  );
  if (reachedExpert) qualifying.add("subject-matter-expert");

  const masteredACourse = courses.some((course) => {
    const outcomeIds = getCourseOutcomeIds(course.id);
    if (outcomeIds.length === 0) return false;
    return outcomeIds.every((outcomeId) => {
      const level = getCompetencyLevel(ctx.outcomeAchievement[outcomeId]);
      return level === "Proficient" || level === "Expert";
    });
  });
  if (masteredACourse) qualifying.add("course-mastery");

  return qualifying;
}
