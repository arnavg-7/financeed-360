import { getLearningPlanByCourseId, type RubricCriterion, type SubmissionFile } from "./learning";
import { getCourseAssessmentQuestions } from "./courses";
import { gradeSubmissionWithAI } from "../lib/aiGrading";
import { SAMPLE_PDF_DATA_URL, SAMPLE_SCAN_DATA_URL } from "./sampleSubmissions";
import type { RubricScore } from "../context/LearningProgressContext";

/**
 * Trainer-side mock submission state — a SEPARATE type from the live learner's
 * AssignmentSubmission so trainer grading of mock learners can never touch real learner state.
 */
export type RosterSubmissionStatus = "submitted" | "ai_suggested" | "graded";

export interface RosterSubmission {
  learnerId: string;
  courseId: string;
  assignmentId: string;
  status: RosterSubmissionStatus;
  submittedAt: string;
  submissionText: string;
  submissionFiles?: SubmissionFile[];
  aiSuggestedScores?: RubricScore[];
  scores?: RubricScore[];
  totalScore?: number;
  maxScore?: number;
  trainerFeedback?: string;
  finalizedBy?: "ai-accepted" | "trainer-adjusted" | "admin-override";
}

export function rosterKey(learnerId: string, courseId: string, assignmentId: string): string {
  return `${learnerId}:${courseId}:${assignmentId}`;
}

function daysAgoISO(days: number): string {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

/** Build a rubric score array where each criterion sits at the given level index (0=best..3=worst). */
function scoresAtLevels(rubric: RubricCriterion[], levelIndexPerCriterion: number[]): RubricScore[] {
  return rubric.map((criterion, i) => {
    const idx = Math.min(levelIndexPerCriterion[i] ?? 1, criterion.levels.length - 1);
    const level = criterion.levels[idx];
    return { criterionId: criterion.id, levelIndex: idx, points: level.points, feedback: level.descriptor };
  });
}

/** The rubric-aware AI draft for a mock submission — varied per learner via the submission key. */
function aiDraft(rubric: RubricCriterion[], spec: SeedSpec): RubricScore[] {
  return gradeSubmissionWithAI(rubric, rosterKey(spec.learnerId, spec.courseId, spec.assignmentId)).scores;
}

function sum(scores: RubricScore[]): number {
  return scores.reduce((s, x) => s + x.points, 0);
}

function maxOf(rubric: RubricCriterion[]): number {
  return rubric.reduce((s, c) => s + c.maxPoints, 0);
}

interface SeedSpec {
  learnerId: string;
  courseId: string;
  assignmentId: string;
  status: RosterSubmissionStatus;
  daysAgo: number;
  /** For graded rows: level index per criterion. */
  levels?: number[];
  finalizedBy?: "ai-adjusted" | "trainer-adjusted" | "ai-accepted";
  /** Previewable file uploads for file/image/video-format assignments. */
  files?: SubmissionFile[];
}

// Pending (ai_suggested) rows populate the grading queue; graded rows feed analytics distributions.
const specs: SeedSpec[] = [
  // cfp-essentials individual assignment (a1) — a healthy grading queue + some finished
  { learnerId: "priya-nair", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "ai_suggested", daysAgo: 1 },
  { learnerId: "marcus-lee", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "ai_suggested", daysAgo: 1 },
  { learnerId: "elena-ruiz", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "ai_suggested", daysAgo: 2 },
  { learnerId: "james-okoro", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "ai_suggested", daysAgo: 2 },
  { learnerId: "liam-chen", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "ai_suggested", daysAgo: 3 },
  { learnerId: "aisha-khan", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "graded", daysAgo: 5, levels: [0, 1, 0], finalizedBy: "trainer-adjusted" },
  { learnerId: "diego-morales", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "graded", daysAgo: 6, levels: [1, 1, 1], finalizedBy: "ai-accepted" },
  { learnerId: "ravi-patel", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "graded", daysAgo: 6, levels: [2, 1, 2], finalizedBy: "trainer-adjusted" },
  { learnerId: "grace-kim", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "graded", daysAgo: 7, levels: [0, 0, 1], finalizedBy: "trainer-adjusted" },
  { learnerId: "lucia-rossi", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a1", status: "submitted", daysAgo: 0 },

  // cfp-essentials group assignment (a2)
  { learnerId: "priya-nair", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a2", status: "ai_suggested", daysAgo: 1 },
  { learnerId: "nadia-hassan", courseId: "cfp-essentials", assignmentId: "cfp-essentials-a2", status: "graded", daysAgo: 4, levels: [1, 0, 1], finalizedBy: "trainer-adjusted" },

  // corporate-finance file-upload assignment (a1) — real previewable submissions (PDF + scanned image)
  {
    learnerId: "priya-nair",
    courseId: "corporate-finance",
    assignmentId: "corporate-finance-a1",
    status: "ai_suggested",
    daysAgo: 1,
    files: [{ name: "capital-investment-appraisal.pdf", kind: "PDF", url: SAMPLE_PDF_DATA_URL }],
  },
  {
    learnerId: "tom-becker",
    courseId: "corporate-finance",
    assignmentId: "corporate-finance-a1",
    status: "ai_suggested",
    daysAgo: 2,
    files: [{ name: "scanned-worksheet.png", kind: "PNG", url: SAMPLE_SCAN_DATA_URL }],
  },

  // stock-market individual assignment (a1)
  { learnerId: "elena-ruiz", courseId: "stock-market", assignmentId: "stock-market-a1", status: "ai_suggested", daysAgo: 1 },
  { learnerId: "sofia-almeida", courseId: "stock-market", assignmentId: "stock-market-a1", status: "ai_suggested", daysAgo: 2 },
  { learnerId: "tom-becker", courseId: "stock-market", assignmentId: "stock-market-a1", status: "graded", daysAgo: 5, levels: [1, 2, 1], finalizedBy: "trainer-adjusted" },
  { learnerId: "omar-farouk", courseId: "stock-market", assignmentId: "stock-market-a1", status: "graded", daysAgo: 6, levels: [0, 1, 0], finalizedBy: "ai-accepted" },
];

function buildSubmission(spec: SeedSpec): RosterSubmission {
  const plan = getLearningPlanByCourseId(spec.courseId);
  const assignment = plan?.assignments.find((a) => a.id === spec.assignmentId);
  const rubric = assignment?.rubric ?? [];
  const base: RosterSubmission = {
    learnerId: spec.learnerId,
    courseId: spec.courseId,
    assignmentId: spec.assignmentId,
    status: spec.status,
    submittedAt: daysAgoISO(spec.daysAgo),
    submissionText:
      `For "${assignment?.title ?? spec.assignmentId}", I began by outlining the client's goals and current position, ` +
      `then worked through the analysis step by step.\n\n` +
      `My key recommendations weigh the trade-offs between risk and return, and I've noted the assumptions behind each figure. ` +
      `I'd welcome feedback on whether the prioritisation matches what you'd expect for this scenario.`,
  };
  if (spec.files) base.submissionFiles = spec.files;
  if (spec.status === "ai_suggested") {
    base.aiSuggestedScores = aiDraft(rubric, spec);
  } else if (spec.status === "graded") {
    const scores = scoresAtLevels(rubric, spec.levels ?? rubric.map(() => 1));
    base.aiSuggestedScores = aiDraft(rubric, spec);
    base.scores = scores;
    base.totalScore = sum(scores);
    base.maxScore = maxOf(rubric);
    base.finalizedBy = spec.finalizedBy === "ai-accepted" ? "ai-accepted" : "trainer-adjusted";
  }
  return base;
}

export function seedRosterSubmissions(): Record<string, RosterSubmission> {
  const out: Record<string, RosterSubmission> = {};
  specs.forEach((spec) => {
    out[rosterKey(spec.learnerId, spec.courseId, spec.assignmentId)] = buildSubmission(spec);
  });
  return out;
}

/** A mock learner's completed final-assessment attempt — separate from the live learner's AssessmentResult. */
export interface RosterAssessmentResult {
  learnerId: string;
  courseId: string;
  answers: (number | null)[];
  overallScore: number;
  overallTotal: number;
}

export function rosterAssessmentKey(learnerId: string, courseId: string): string {
  return `${learnerId}:${courseId}`;
}

/** Builds an answers array from the course's real question bank, missing the given question indices. */
function buildAnswers(courseId: string, wrongAt: number[] = []): (number | null)[] {
  const questions = getCourseAssessmentQuestions(courseId);
  return questions.map((q, i) => {
    if (!wrongAt.includes(i)) return q.correctIndex;
    return (q.correctIndex + 1) % q.options.length;
  });
}

interface AssessmentSeedSpec {
  learnerId: string;
  courseId: string;
  wrongAt?: number[];
}

const assessmentSpecs: AssessmentSeedSpec[] = [
  { learnerId: "aisha-khan", courseId: "cfp-essentials" },
  { learnerId: "diego-morales", courseId: "cfp-essentials", wrongAt: [1] },
  { learnerId: "grace-kim", courseId: "cfp-essentials", wrongAt: [0, 2] },
  { learnerId: "tom-becker", courseId: "stock-market", wrongAt: [2] },
  { learnerId: "omar-farouk", courseId: "stock-market" },
];

export function seedRosterAssessmentResults(): Record<string, RosterAssessmentResult> {
  const out: Record<string, RosterAssessmentResult> = {};
  assessmentSpecs.forEach((spec) => {
    const answers = buildAnswers(spec.courseId, spec.wrongAt);
    const questions = getCourseAssessmentQuestions(spec.courseId);
    const overallScore = questions.filter((q, i) => answers[i] === q.correctIndex).length;
    out[rosterAssessmentKey(spec.learnerId, spec.courseId)] = {
      learnerId: spec.learnerId,
      courseId: spec.courseId,
      answers,
      overallScore,
      overallTotal: questions.length,
    };
  });
  return out;
}

/** Seeded per-learner course progress percentages, for roster + analytics views. */
export const rosterProgressPercent: Record<string, Record<string, number>> = {
  "priya-nair": { "cfp-essentials": 72, "stock-market": 45, "corporate-finance": 20 },
  "marcus-lee": { "cfp-essentials": 60, "mutual-funds": 88 },
  "elena-ruiz": { "cfp-essentials": 90, "stock-market": 55, "tax-planning": 100 },
  "james-okoro": { "cfp-essentials": 48, "stock-market": 30 },
  "sofia-almeida": { "stock-market": 40, "corporate-finance": 15 },
  "liam-chen": { "cfp-essentials": 33, "mutual-funds": 50, "tax-planning": 70 },
  "nadia-hassan": { "cfp-essentials": 66, "personal-finance": 100 },
  "tom-becker": { "stock-market": 80, "corporate-finance": 25, "mutual-funds": 40 },
  "aisha-khan": { "cfp-essentials": 95, "tax-planning": 60 },
  "diego-morales": { "cfp-essentials": 78, "stock-market": 22 },
  "hannah-white": { "mutual-funds": 35, "personal-finance": 90 },
  "ravi-patel": { "cfp-essentials": 70, "corporate-finance": 44 },
  "grace-kim": { "cfp-essentials": 85, "stock-market": 60, "mutual-funds": 30 },
  "omar-farouk": { "stock-market": 52, "tax-planning": 40 },
  "lucia-rossi": { "cfp-essentials": 12, "personal-finance": 100, "tax-planning": 58 },
};
