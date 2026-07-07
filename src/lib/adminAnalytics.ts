import type { LearningPlan } from "../data/learning";
import type { AssignmentSubmission, AssessmentResult, RubricScore } from "../context/LearningProgressContext";
import type { RosterSubmission } from "../data/rosterProgress";
import type { RosterLearner } from "../data/roster";
import { getRosterLearnerById } from "../data/roster";
import { getCourseById } from "../data/courses";
import { computeSimilarityScore } from "./integritySignals";
import { getCompetencyLevel, type CompetencyLevel } from "./gamification";
import type { GradingQueueItem } from "../hooks/useTrainerGradingItems";

export interface CourseEffectivenessRow {
  courseId: string;
  enrolledCount: number;
  avgProgress: number;
  submissionCount: number;
  gradedCount: number;
  pendingCount: number;
  scoreDistributionBuckets: { label: string; count: number }[];
}

/**
 * Extracted verbatim from `AssignmentAnalyticsPage`'s inline `useMemo` — the Trainer's
 * course-scoped analytics and Admin's platform-wide view now share this one computation,
 * so the same course always shows the same numbers in both places.
 */
export function computeCourseEffectiveness(
  courseId: string,
  plan: LearningPlan | undefined,
  roster: RosterLearner[],
  rosterSubmissions: Record<string, RosterSubmission>,
  rosterProgressPercent: Record<string, Record<string, number>>
): CourseEffectivenessRow | null {
  if (!plan) return null;
  const enrolled = roster.filter((l) => l.enrolledCourseIds.includes(courseId));
  const progresses = enrolled
    .map((l) => rosterProgressPercent[l.id]?.[courseId])
    .filter((p): p is number => typeof p === "number");
  const avgProgress =
    progresses.length > 0 ? Math.round(progresses.reduce((s, p) => s + p, 0) / progresses.length) : 0;

  const courseSubs = Object.values(rosterSubmissions).filter((s) => s.courseId === courseId);
  const graded = courseSubs.filter((s) => s.status === "graded");
  const pending = courseSubs.filter((s) => s.status === "ai_suggested" || s.status === "submitted");

  const buckets = [
    { label: "0-59%", min: 0, max: 59, count: 0 },
    { label: "60-74%", min: 60, max: 74, count: 0 },
    { label: "75-89%", min: 75, max: 89, count: 0 },
    { label: "90-100%", min: 90, max: 100, count: 0 },
  ];
  graded.forEach((s) => {
    if (!s.totalScore || !s.maxScore) return;
    const pct = Math.round((s.totalScore / s.maxScore) * 100);
    const b = buckets.find((x) => pct >= x.min && pct <= x.max);
    if (b) b.count += 1;
  });

  return {
    courseId,
    enrolledCount: enrolled.length,
    avgProgress,
    submissionCount: courseSubs.length,
    gradedCount: graded.length,
    pendingCount: pending.length,
    scoreDistributionBuckets: buckets.map((b) => ({ label: b.label, count: b.count })),
  };
}

export function computeAllCourseEffectiveness(
  courseIds: string[],
  getPlan: (courseId: string) => LearningPlan | undefined,
  roster: RosterLearner[],
  rosterSubmissions: Record<string, RosterSubmission>,
  rosterProgressPercent: Record<string, Record<string, number>>
): CourseEffectivenessRow[] {
  return courseIds
    .map((id) => computeCourseEffectiveness(id, getPlan(id), roster, rosterSubmissions, rosterProgressPercent))
    .filter((row): row is CourseEffectivenessRow => row !== null);
}

export interface PlatformOutcomeAchievement {
  outcomeId: string;
  earned: number;
  possible: number;
  competencyLevel: CompetencyLevel;
}

/** Aggregates outcome mastery across the live learner and the whole mock roster. */
export function computePlatformOutcomeAchievement(
  liveSubmissions: Record<string, AssignmentSubmission>,
  liveAssessmentResults: Record<string, AssessmentResult>,
  rosterSubmissions: Record<string, RosterSubmission>,
  getPlan: (courseId: string) => LearningPlan | undefined
): PlatformOutcomeAchievement[] {
  const acc: Record<string, { earned: number; possible: number }> = {};
  const add = (id: string, earned: number, possible: number) => {
    if (!acc[id]) acc[id] = { earned: 0, possible: 0 };
    acc[id].earned += earned;
    acc[id].possible += possible;
  };

  Object.values(liveAssessmentResults).forEach((result) => {
    Object.entries(result.scoreByOutcome).forEach(([outcomeId, { correct, total }]) => add(outcomeId, correct, total));
  });

  Object.values(liveSubmissions).forEach((sub) => {
    if (sub.status !== "graded" || sub.totalScore == null || sub.maxScore == null) return;
    const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
    assignment?.outcomeIds.forEach((id) => add(id, sub.totalScore!, sub.maxScore!));
  });

  Object.values(rosterSubmissions).forEach((sub) => {
    if (sub.status !== "graded" || sub.totalScore == null || sub.maxScore == null) return;
    const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
    assignment?.outcomeIds.forEach((id) => add(id, sub.totalScore!, sub.maxScore!));
  });

  return Object.entries(acc).map(([outcomeId, stat]) => ({
    outcomeId,
    earned: stat.earned,
    possible: stat.possible,
    competencyLevel: getCompetencyLevel(stat),
  }));
}

export interface GradingBacklogSummary {
  totalPending: number;
  oldestPendingDaysAgo: number;
  byCourse: Record<string, number>;
}

/** Wraps `useTrainerGradingItems`'s output into a platform-wide backlog summary. */
export function computeGradingBacklog(items: GradingQueueItem[]): GradingBacklogSummary {
  const byCourse: Record<string, number> = {};
  let oldestTimestamp: number | null = null;
  items.forEach((item) => {
    byCourse[item.courseTitle] = (byCourse[item.courseTitle] ?? 0) + 1;
    if (item.submittedAt) {
      const t = new Date(item.submittedAt).getTime();
      if (oldestTimestamp === null || t < oldestTimestamp) oldestTimestamp = t;
    }
  });
  const oldestPendingDaysAgo =
    oldestTimestamp != null ? Math.max(0, Math.floor((Date.now() - oldestTimestamp) / (24 * 60 * 60 * 1000))) : 0;
  return { totalPending: items.length, oldestPendingDaysAgo, byCourse };
}

export interface IntegrityCase {
  key: string;
  scope: "live" | "roster";
  learnerName: string;
  courseTitle: string;
  assignmentTitle: string;
  rubricScores: RubricScore[] | undefined;
  similarityScore: number;
  status: "pending" | "graded";
}

/** Reuses the same deterministic `computeSimilarityScore` seed convention as the Trainer's grading panel. */
export function computeIntegrityCases(
  liveSubmissions: Record<string, AssignmentSubmission>,
  rosterSubmissions: Record<string, RosterSubmission>,
  getPlan: (courseId: string) => LearningPlan | undefined,
  threshold: number
): IntegrityCase[] {
  const cases: IntegrityCase[] = [];
  const aaronName = getRosterLearnerById("aaron-smith")?.name ?? "Aaron Smith";

  Object.entries(liveSubmissions).forEach(([key, sub]) => {
    if (sub.status === "not_submitted") return;
    const similarityScore = computeSimilarityScore(`live:${key}`);
    if (similarityScore < threshold) return;
    const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
    if (!assignment) return;
    cases.push({
      key: `live:${key}`,
      scope: "live",
      learnerName: aaronName,
      courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
      assignmentTitle: assignment.title,
      rubricScores: sub.scores ?? sub.aiSuggestedScores,
      similarityScore,
      status: sub.status === "graded" ? "graded" : "pending",
    });
  });

  Object.entries(rosterSubmissions).forEach(([key, sub]) => {
    const similarityScore = computeSimilarityScore(`roster:${key}`);
    if (similarityScore < threshold) return;
    const assignment = getPlan(sub.courseId)?.assignments.find((a) => a.id === sub.assignmentId);
    if (!assignment) return;
    cases.push({
      key: `roster:${key}`,
      scope: "roster",
      learnerName: getRosterLearnerById(sub.learnerId)?.name ?? sub.learnerId,
      courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
      assignmentTitle: assignment.title,
      rubricScores: sub.scores ?? sub.aiSuggestedScores,
      similarityScore,
      status: sub.status === "graded" ? "graded" : "pending",
    });
  });

  return cases.sort((a, b) => b.similarityScore - a.similarityScore);
}
