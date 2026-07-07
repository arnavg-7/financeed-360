import { getCourseById } from "./courses";
import { getLearningPlanByCourseId } from "./learning";
import { getBadgeById } from "./badges";
import { computeQualifyingBadgeIds } from "../lib/gamification";
import type { AssignmentSubmission, AssessmentResult, AppNotification } from "../context/LearningProgressContext";

/**
 * Seed data so Aaron Smith's account (see DEFAULT_STATUSES in EnrollmentContext) looks
 * lived-in from the first load, matching the two courses already certified by default.
 */
const SEEDED_COURSE_IDS = ["personal-finance", "tax-planning"];

export const DUMMY_COMPLETED_LESSON_IDS: Record<string, Set<string>> = Object.fromEntries(
  SEEDED_COURSE_IDS.map((courseId) => {
    const plan = getLearningPlanByCourseId(courseId);
    const lessonIds = plan ? plan.modules.flatMap((m) => m.lessons.map((l) => l.id)) : [];
    return [courseId, new Set(lessonIds)];
  })
);

function buildGradedSubmission(courseId: string, assignmentId: string, daysAgo: number): AssignmentSubmission {
  const plan = getLearningPlanByCourseId(courseId);
  const assignment = plan?.assignments.find((a) => a.id === assignmentId);
  if (!assignment) throw new Error(`Unknown assignment ${assignmentId} for dummy progress data`);

  const scores = assignment.rubric.map((criterionItem) => {
    const level = criterionItem.levels[1] ?? criterionItem.levels[0];
    return {
      criterionId: criterionItem.id,
      levelIndex: 1,
      points: level.points,
      feedback: level.descriptor,
    };
  });
  const totalScore = scores.reduce((sum, s) => sum + s.points, 0);
  const maxScore = assignment.rubric.reduce((sum, c) => sum + c.maxPoints, 0);

  return {
    assignmentId,
    courseId,
    status: "graded",
    submittedAt: daysAgoToISO(daysAgo),
    scores,
    totalScore,
    maxScore,
  };
}

function daysAgoToISO(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

export const DUMMY_SUBMISSIONS: Record<string, AssignmentSubmission> = {
  "personal-finance:personal-finance-a1": buildGradedSubmission("personal-finance", "personal-finance-a1", 20),
  "personal-finance:personal-finance-a2": buildGradedSubmission("personal-finance", "personal-finance-a2", 16),
  "tax-planning:tax-planning-a1": buildGradedSubmission("tax-planning", "tax-planning-a1", 12),
  "tax-planning:tax-planning-a2": buildGradedSubmission("tax-planning", "tax-planning-a2", 9),
};

export const DUMMY_ASSESSMENT_RESULTS: Record<string, AssessmentResult> = {
  "personal-finance": {
    key: "personal-finance",
    scoreByOutcome: {
      "financial-planning": { correct: 4, total: 5 },
      "retirement-planning": { correct: 2, total: 4 },
      "tax-planning": { correct: 1, total: 3 },
    },
    overallScore: 7,
    overallTotal: 12,
  },
  "tax-planning": {
    key: "tax-planning",
    scoreByOutcome: {
      "tax-planning": { correct: 5, total: 5 },
      "regulatory-compliance": { correct: 5, total: 5 },
    },
    overallScore: 10,
    overallTotal: 10,
  },
};

export const DUMMY_GAMIFICATION_SEED = {
  currentStreak: 7,
  longestStreak: 7,
};

const dummyOutcomeAchievement: Record<string, { earned: number; possible: number }> = {};
(function accumulate() {
  const add = (id: string, earned: number, possible: number) => {
    if (!dummyOutcomeAchievement[id]) dummyOutcomeAchievement[id] = { earned: 0, possible: 0 };
    dummyOutcomeAchievement[id].earned += earned;
    dummyOutcomeAchievement[id].possible += possible;
  };
  Object.values(DUMMY_ASSESSMENT_RESULTS).forEach((result) => {
    Object.entries(result.scoreByOutcome).forEach(([outcomeId, { correct, total }]) => add(outcomeId, correct, total));
  });
  Object.values(DUMMY_SUBMISSIONS).forEach((submission) => {
    const plan = getLearningPlanByCourseId(submission.courseId);
    const assignment = plan?.assignments.find((a) => a.id === submission.assignmentId);
    assignment?.outcomeIds.forEach((outcomeId) => add(outcomeId, submission.totalScore!, submission.maxScore!));
  });
})();

const dummyQualifyingBadgeIds = computeQualifyingBadgeIds({
  statuses: { "personal-finance": "certified", "tax-planning": "certified" },
  standaloneCertifications: new Set(),
  submissions: DUMMY_SUBMISSIONS,
  assessmentResults: DUMMY_ASSESSMENT_RESULTS,
  outcomeAchievement: dummyOutcomeAchievement,
  currentStreak: DUMMY_GAMIFICATION_SEED.currentStreak,
});

export const DUMMY_EARNED_BADGE_IDS: string[] = Array.from(dummyQualifyingBadgeIds);

/** Roughly when each badge would have been earned, for a believable achievement timeline. */
const BADGE_DAYS_AGO: Record<string, number> = {
  "first-certification": 20,
  collaborator: 16,
  "streak-3": 5,
  "precision-analyst": 4,
  "subject-matter-expert": 4,
  "course-mastery": 4,
  "streak-7": 1,
};

function notificationAt(daysAgo: number, tag: string, title: string, body: string): AppNotification {
  return {
    id: `dummy-${tag}-${title}`.toLowerCase().replace(/\s+/g, "-"),
    createdAt: Date.now() - daysAgo * 24 * 60 * 60 * 1000,
    tag,
    title,
    body,
  };
}

export const DUMMY_NOTIFICATIONS: AppNotification[] = [
  notificationAt(
    20,
    "Certification",
    "Course Certified",
    `You've completed "${getCourseById("personal-finance")?.title}".`
  ),
  notificationAt(
    20,
    "Program",
    "New Course Unlocked",
    `"${getCourseById("tax-planning")?.title}" is now available in Certified Financial Planner Pathway.`
  ),
  notificationAt(9, "Certification", "Course Certified", `You've completed "${getCourseById("tax-planning")?.title}".`),
  notificationAt(
    9,
    "Program",
    "New Course Unlocked",
    `"${getCourseById("cfp-essentials")?.title}" is now available in Certified Financial Planner Pathway.`
  ),
  ...DUMMY_EARNED_BADGE_IDS.map((id) => {
    const badge = getBadgeById(id);
    const daysAgo = BADGE_DAYS_AGO[id] ?? 1;
    return notificationAt(daysAgo, "Achievement", `Badge Earned: ${badge?.label ?? id}`, badge?.description ?? "");
  }),
].sort((a, b) => b.createdAt - a.createdAt);
