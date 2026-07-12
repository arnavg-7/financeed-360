import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getLearningPlanByCourseId,
  isLessonUnlocked as pureIsLessonUnlocked,
  isModuleUnlocked as pureIsModuleUnlocked,
  isAssignmentUnlocked as pureIsAssignmentUnlocked,
  isFinalAssessmentUnlocked as pureIsFinalAssessmentUnlocked,
  courseProgressPercent as pureCourseProgressPercent,
  type SubmissionFile,
} from "../data/learning";
import { gradeSubmissionWithAI } from "../lib/aiGrading";
import { getCourseById, type AssessmentQuestion } from "../data/courses";
import { getProgramById, getLivePrograms } from "../data/programs";
import { useEnrollment } from "./EnrollmentContext";
import { useAdminSettings } from "./AdminSettingsContext";
import { getBadgeById } from "../data/badges";
import { computeFinalScore } from "../data/gradingPolicy";
import {
  loadGamificationState,
  saveGamificationState,
  computeUpdatedStreak,
  computeQualifyingBadgeIds,
  computeOutcomeAchievement,
} from "../lib/gamification";
import {
  DUMMY_COMPLETED_LESSON_IDS,
  DUMMY_SUBMISSIONS,
  DUMMY_ASSESSMENT_RESULTS,
  DUMMY_NOTIFICATIONS,
  DUMMY_GAMIFICATION_SEED,
  DUMMY_EARNED_BADGE_IDS,
} from "../data/dummyProgress";

type SubmissionStatus =
  | "not_submitted"
  | "submitted"
  | "grading" // transient: AI is generating a suggested grade
  | "ai_suggested" // stable: AI has drafted a grade, awaiting trainer finalization
  | "graded"; // trainer-finalized

export interface RubricScore {
  criterionId: string;
  levelIndex: number;
  points: number;
  feedback: string;
}

export interface ScoredAttempt {
  scores: RubricScore[];
  totalScore: number;
  maxScore: number;
  submittedAt: string;
}

/** What a learner submits, adapted to the assessment's submission format. */
export interface SubmissionPayload {
  text?: string;
  /** Attached files — name/kind plus an in-session object URL for preview (see SubmissionFile). */
  files?: SubmissionFile[];
  /** External-link submissions. */
  url?: string;
  /** MCQ answers (selected option index per question). */
  answers?: (number | null)[];
}

export interface AssignmentSubmission {
  assignmentId: string;
  courseId: string;
  status: SubmissionStatus;
  submittedAt?: string;
  submissionText?: string; // the learner's submitted answer/work, shown to the trainer when grading
  submissionFiles?: SubmissionFile[]; // attached file/media uploads (previewable in-session)
  submissionUrl?: string; // external-link submissions
  submissionAnswers?: (number | null)[]; // MCQ answers
  autoScore?: { correct: number; total: number }; // auto-graded result (MCQ)
  aiSuggestedScores?: RubricScore[]; // AI draft; never shown to learner as final
  scores?: RubricScore[]; // ONLY set by finalizeGrade (= trainer-confirmed)
  totalScore?: number;
  maxScore?: number;
  trainerFeedback?: string; // free-form instructor feedback, set on finalize
  finalizedAt?: string;
  finalizedBy?: "ai-accepted" | "trainer-adjusted" | "admin-override";
  attemptHistory?: ScoredAttempt[]; // prior finalized attempts, for best-of-N grading
}

export interface AssessmentResult {
  key: string;
  scoreByOutcome: Record<string, { correct: number; total: number }>;
  overallScore: number;
  overallTotal: number;
  /** The learner's selected option per question index — powers the trainer's answer-sheet view. */
  answers?: (number | null)[];
}

export interface AppNotification {
  id: string;
  createdAt: number;
  tag: string;
  title: string;
  body: string;
}

const SUBMIT_TO_GRADING_MS = 1500;
const GRADING_TO_GRADED_MS = 3000;

interface LearningProgressContextValue {
  completedLessonIds: Record<string, Set<string>>;
  completeLesson: (courseId: string, lessonId: string) => void;
  courseProgressPercent: (courseId: string) => number;

  submissions: Record<string, AssignmentSubmission>;
  submitAssignment: (courseId: string, assignmentId: string, payload: SubmissionPayload) => void;
  finalizeGrade: (
    courseId: string,
    assignmentId: string,
    scores: RubricScore[],
    finalizedBy: "ai-accepted" | "trainer-adjusted" | "admin-override",
    feedback?: string
  ) => void;
  resubmitAssignment: (courseId: string, assignmentId: string) => void;

  assessmentResults: Record<string, AssessmentResult>;
  recordAssessmentResult: (
    key: string,
    questions: AssessmentQuestion[],
    answers: (number | null)[]
  ) => AssessmentResult;

  isLessonUnlocked: (courseId: string, moduleId: string, lessonId: string) => boolean;
  isModuleUnlocked: (courseId: string, moduleId: string) => boolean;
  isAssignmentUnlocked: (courseId: string, assignmentId: string) => boolean;
  isFinalAssessmentUnlocked: (courseId: string) => boolean;
  isCourseUnlockedInProgram: (programId: string, courseId: string) => boolean;

  outcomeAchievement: () => Record<string, { earned: number; possible: number }>;

  notifications: AppNotification[];
  dismissNotification: (id: string) => void;

  currentStreak: number;
  longestStreak: number;
  earnedBadgeIds: Set<string>;
}

const LearningProgressContext = createContext<LearningProgressContextValue | undefined>(undefined);

export function LearningProgressProvider({ children }: { children: ReactNode }) {
  const { statuses, standaloneCertifications } = useEnrollment();
  const { settings } = useAdminSettings();
  const [completedLessonIds, setCompletedLessonIds] = useState<Record<string, Set<string>>>(
    DUMMY_COMPLETED_LESSON_IDS
  );
  const [submissions, setSubmissions] = useState<Record<string, AssignmentSubmission>>(DUMMY_SUBMISSIONS);
  const [assessmentResults, setAssessmentResults] =
    useState<Record<string, AssessmentResult>>(DUMMY_ASSESSMENT_RESULTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(DUMMY_NOTIFICATIONS);
  const prevStatusesRef = useRef(statuses);

  const initialGamificationState = useRef(loadGamificationState()).current;
  const isFreshGamificationState =
    initialGamificationState.lastActiveDateISO === null && initialGamificationState.earnedBadgeIds.length === 0;
  const [currentStreak, setCurrentStreak] = useState(
    isFreshGamificationState ? DUMMY_GAMIFICATION_SEED.currentStreak : initialGamificationState.currentStreak
  );
  const [longestStreak, setLongestStreak] = useState(
    isFreshGamificationState ? DUMMY_GAMIFICATION_SEED.longestStreak : initialGamificationState.longestStreak
  );
  const [lastActiveDateISO, setLastActiveDateISO] = useState(
    isFreshGamificationState ? new Date().toISOString() : initialGamificationState.lastActiveDateISO
  );
  const [earnedBadgeIds, setEarnedBadgeIds] = useState<Set<string>>(
    new Set(isFreshGamificationState ? DUMMY_EARNED_BADGE_IDS : initialGamificationState.earnedBadgeIds)
  );

  function pushNotification(tag: string, title: string, body: string) {
    const notification: AppNotification = {
      id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: Date.now(),
      tag,
      title,
      body,
    };
    setNotifications((prev) => [notification, ...prev]);
  }

  function dismissNotification(id: string) {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }

  function recordActivity() {
    const updated = computeUpdatedStreak(lastActiveDateISO, currentStreak, longestStreak);
    if (updated.currentStreak === currentStreak && updated.lastActiveDateISO === lastActiveDateISO) return;

    const crossedMilestone = [3, 7].find((m) => currentStreak < m && updated.currentStreak >= m);
    setCurrentStreak(updated.currentStreak);
    setLongestStreak(updated.longestStreak);
    setLastActiveDateISO(updated.lastActiveDateISO);
    saveGamificationState({
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      lastActiveDateISO: updated.lastActiveDateISO,
      earnedBadgeIds: Array.from(earnedBadgeIds),
    });

    if (crossedMilestone) {
      pushNotification(
        "Streak",
        `${crossedMilestone}-Day Streak`,
        `You've stayed active for ${crossedMilestone} days in a row. Keep it up!`
      );
    }
  }

  function completeLesson(courseId: string, lessonId: string) {
    recordActivity();
    const plan = getLearningPlanByCourseId(courseId);
    const currentSet = completedLessonIds[courseId] ?? new Set<string>();
    if (currentSet.has(lessonId)) return;
    const nextSet = new Set(currentSet);
    nextSet.add(lessonId);
    setCompletedLessonIds((prev) => ({ ...prev, [courseId]: nextSet }));

    if (!plan) return;
    const beforePercent = pureCourseProgressPercent(plan, currentSet);
    const afterPercent = pureCourseProgressPercent(plan, nextSet);
    const crossed = [25, 50, 75, 100].find((m) => beforePercent < m && afterPercent >= m);
    if (crossed === 100) {
      pushNotification(
        "Progress",
        "All Lessons Complete",
        `You've completed every lesson in "${getCourseById(courseId)?.title ?? courseId}". The final assessment is now unlocked.`
      );
    } else if (crossed) {
      pushNotification("Progress", `${crossed}% Course Progress`, `You're ${crossed}% through this course. Keep going!`);
    }

    plan.assignments.forEach((assignment) => {
      const wasUnlocked = pureIsAssignmentUnlocked(plan, assignment, currentSet);
      const nowUnlocked = pureIsAssignmentUnlocked(plan, assignment, nextSet);
      if (!wasUnlocked && nowUnlocked) {
        pushNotification("Assignment", "New Assignment Available", `"${assignment.title}" is now available.`);
      }
    });
  }

  function courseProgressPercent(courseId: string): number {
    const plan = getLearningPlanByCourseId(courseId);
    if (!plan) return 0;
    return pureCourseProgressPercent(plan, completedLessonIds[courseId] ?? new Set<string>());
  }

  function submitAssignment(courseId: string, assignmentId: string, payload: SubmissionPayload) {
    recordActivity();
    const key = `${courseId}:${assignmentId}`;
    const plan = getLearningPlanByCourseId(courseId);
    const assignment = plan?.assignments.find((a) => a.id === assignmentId);
    const submittedAt = new Date().toISOString();

    // In-built MCQ assessments are auto-scored on submit — no AI/trainer step.
    if (assignment?.submissionFormat === "mcq" && assignment.questions) {
      const questions = assignment.questions;
      const answers = payload.answers ?? [];
      const result = recordAssessmentResult(key, questions, answers);
      setSubmissions((prev) => ({
        ...prev,
        [key]: {
          assignmentId,
          courseId,
          status: "graded",
          submittedAt,
          submissionAnswers: answers,
          autoScore: { correct: result.overallScore, total: result.overallTotal },
          finalizedAt: submittedAt,
          finalizedBy: "ai-accepted",
        },
      }));
      return;
    }

    setSubmissions((prev) => ({
      ...prev,
      [key]: {
        assignmentId,
        courseId,
        status: "submitted",
        submittedAt,
        submissionText: payload.text?.trim() || undefined,
        submissionFiles: payload.files?.length ? payload.files : undefined,
        submissionUrl: payload.url?.trim() || undefined,
      },
    }));

    // Platform-wide AI-assisted grading is off: the submission stays "submitted" for manual grading.
    if (!settings.aiGradingEnabled) return;

    setTimeout(() => {
      setSubmissions((prev) =>
        prev[key] ? { ...prev, [key]: { ...prev[key], status: "grading" } } : prev
      );
    }, SUBMIT_TO_GRADING_MS);

    // After a delay, the "AI" produces a DRAFT grade — a rubric-aware, per-criterion score
    // derived deterministically from the submission (see lib/aiGrading). It's a suggestion only:
    // the submission stays "ai_suggested" until a trainer reviews and finalizes it.
    setTimeout(() => {
      const plan = getLearningPlanByCourseId(courseId);
      const assignment = plan?.assignments.find((a) => a.id === assignmentId);
      if (!assignment) return;
      const aiSuggestedScores = gradeSubmissionWithAI(assignment.rubric, key).scores;
      setSubmissions((prev) =>
        prev[key]
          ? { ...prev, [key]: { ...prev[key], status: "ai_suggested", aiSuggestedScores } }
          : prev
      );
    }, SUBMIT_TO_GRADING_MS + GRADING_TO_GRADED_MS);
  }

  /** Trainer confirms a grade (either accepting the AI draft verbatim or after adjusting it). */
  function finalizeGrade(
    courseId: string,
    assignmentId: string,
    scores: RubricScore[],
    finalizedBy: "ai-accepted" | "trainer-adjusted" | "admin-override",
    feedback?: string
  ) {
    const key = `${courseId}:${assignmentId}`;
    const plan = getLearningPlanByCourseId(courseId);
    const assignment = plan?.assignments.find((a) => a.id === assignmentId);
    const existing = submissions[key];
    if (!assignment || !existing) return;

    const rawTotal = scores.reduce((sum, s) => sum + s.points, 0);
    const rawMax = assignment.rubric.reduce((sum, c) => sum + c.maxPoints, 0);
    const thisAttempt = {
      scores,
      totalScore: rawTotal,
      maxScore: rawMax,
      submittedAt: existing.submittedAt ?? new Date().toISOString(),
    };
    // Apply the assignment's own grading policy, falling back to the course's policy and then
    // the org-wide default (e.g. best-of-2 picks the best of this attempt + any prior attempts).
    const { totalScore, maxScore } = computeFinalScore(
      [...(existing.attemptHistory ?? []), thisAttempt],
      assignment.gradingPolicy,
      assignment.rubric,
      getCourseById(courseId)?.gradingPolicy ?? settings.defaultGradingPolicy
    );

    setSubmissions((prev) =>
      prev[key]
        ? {
            ...prev,
            [key]: {
              ...prev[key],
              status: "graded",
              scores,
              totalScore,
              maxScore,
              trainerFeedback: feedback?.trim() || undefined,
              finalizedAt: new Date().toISOString(),
              finalizedBy,
            },
          }
        : prev
    );
    pushNotification(
      "Assignment",
      "Assignment Graded",
      `"${assignment.title}" has been graded by your instructor: ${totalScore}/${maxScore} points.`
    );
  }

  /** Learner re-attempts a graded assignment; the prior finalized attempt is kept for best-of-N. */
  function resubmitAssignment(courseId: string, assignmentId: string) {
    recordActivity();
    const key = `${courseId}:${assignmentId}`;
    setSubmissions((prev) => {
      const current = prev[key];
      if (!current || current.status !== "graded" || !current.scores) return prev;
      const priorAttempt: ScoredAttempt = {
        scores: current.scores,
        totalScore: current.totalScore ?? 0,
        maxScore: current.maxScore ?? 0,
        submittedAt: current.submittedAt ?? new Date().toISOString(),
      };
      return {
        ...prev,
        [key]: {
          assignmentId,
          courseId,
          status: "submitted",
          submittedAt: new Date().toISOString(),
          attemptHistory: [...(current.attemptHistory ?? []), priorAttempt],
        },
      };
    });

    if (!settings.aiGradingEnabled) return;

    setTimeout(() => {
      const plan = getLearningPlanByCourseId(courseId);
      const assignment = plan?.assignments.find((a) => a.id === assignmentId);
      if (!assignment) return;
      // Seed the re-attempt with a distinct suffix so its AI draft differs from the first attempt.
      const aiSuggestedScores = gradeSubmissionWithAI(assignment.rubric, `${key}:reattempt`).scores;
      setSubmissions((prev) =>
        prev[key] ? { ...prev, [key]: { ...prev[key], status: "ai_suggested", aiSuggestedScores } } : prev
      );
    }, SUBMIT_TO_GRADING_MS + GRADING_TO_GRADED_MS);
  }

  function recordAssessmentResult(
    key: string,
    questions: AssessmentQuestion[],
    answers: (number | null)[]
  ): AssessmentResult {
    recordActivity();
    const scoreByOutcome: Record<string, { correct: number; total: number }> = {};
    let overallScore = 0;
    questions.forEach((question, index) => {
      const isCorrect = answers[index] === question.correctIndex;
      if (isCorrect) overallScore += 1;
      (question.outcomeIds ?? []).forEach((outcomeId) => {
        if (!scoreByOutcome[outcomeId]) scoreByOutcome[outcomeId] = { correct: 0, total: 0 };
        scoreByOutcome[outcomeId].total += 1;
        if (isCorrect) scoreByOutcome[outcomeId].correct += 1;
      });
    });
    const result: AssessmentResult = {
      key,
      scoreByOutcome,
      overallScore,
      overallTotal: questions.length,
      answers,
    };
    setAssessmentResults((prev) => ({ ...prev, [key]: result }));
    pushNotification("Assessment", "Assessment Completed", `You scored ${overallScore}/${questions.length}.`);
    return result;
  }

  function isLessonUnlocked(courseId: string, moduleId: string, lessonId: string): boolean {
    const plan = getLearningPlanByCourseId(courseId);
    if (!plan) return false;
    return pureIsLessonUnlocked(plan, moduleId, lessonId, completedLessonIds[courseId] ?? new Set());
  }

  function isModuleUnlocked(courseId: string, moduleId: string): boolean {
    const plan = getLearningPlanByCourseId(courseId);
    if (!plan) return false;
    return pureIsModuleUnlocked(plan, moduleId, completedLessonIds[courseId] ?? new Set());
  }

  function isAssignmentUnlocked(courseId: string, assignmentId: string): boolean {
    const plan = getLearningPlanByCourseId(courseId);
    const assignment = plan?.assignments.find((a) => a.id === assignmentId);
    if (!plan || !assignment) return false;
    return pureIsAssignmentUnlocked(plan, assignment, completedLessonIds[courseId] ?? new Set());
  }

  function isFinalAssessmentUnlocked(courseId: string): boolean {
    const plan = getLearningPlanByCourseId(courseId);
    if (!plan) return false;
    return pureIsFinalAssessmentUnlocked(plan, completedLessonIds[courseId] ?? new Set());
  }

  function isCourseUnlockedInProgram(programId: string, courseId: string): boolean {
    const program = getProgramById(programId);
    if (!program) return false;
    const idx = program.courseIds.indexOf(courseId);
    if (idx <= 0) return true;
    const prevStatus = statuses[program.courseIds[idx - 1]];
    return prevStatus === "certified" || prevStatus === "completed";
  }

  function outcomeAchievement(): Record<string, { earned: number; possible: number }> {
    return computeOutcomeAchievement(assessmentResults, submissions);
  }

  // Watch enrollment status changes to surface certification + program-unlock notifications.
  useEffect(() => {
    const prev = prevStatusesRef.current;
    getLivePrograms().forEach((program) => {
      program.courseIds.forEach((courseId, idx) => {
        const wasDone = prev[courseId] === "certified" || prev[courseId] === "completed";
        const isDone = statuses[courseId] === "certified" || statuses[courseId] === "completed";
        if (!wasDone && isDone) {
          const course = getCourseById(courseId);
          pushNotification("Certification", "Course Certified", `You've completed "${course?.title ?? courseId}".`);
          const nextCourseId = program.courseIds[idx + 1];
          if (nextCourseId) {
            const nextCourse = getCourseById(nextCourseId);
            pushNotification(
              "Program",
              "New Course Unlocked",
              `"${nextCourse?.title ?? nextCourseId}" is now available in ${program.title}.`
            );
          }
        }
      });
    });
    prevStatusesRef.current = statuses;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statuses]);

  // Union newly-qualifying badges into permanently-earned state; never removes a badge once earned.
  useEffect(() => {
    const qualifying = computeQualifyingBadgeIds({
      statuses,
      standaloneCertifications,
      submissions,
      assessmentResults,
      outcomeAchievement: outcomeAchievement(),
      currentStreak,
    });

    const newlyEarned = Array.from(qualifying).filter((id) => !earnedBadgeIds.has(id));
    if (newlyEarned.length === 0) return;

    const nextEarned = new Set(earnedBadgeIds);
    newlyEarned.forEach((id) => nextEarned.add(id));
    setEarnedBadgeIds(nextEarned);
    saveGamificationState({
      currentStreak,
      longestStreak,
      lastActiveDateISO,
      earnedBadgeIds: Array.from(nextEarned),
    });

    newlyEarned.forEach((id) => {
      const badge = getBadgeById(id);
      if (!badge) return;
      pushNotification("Achievement", `Badge Earned: ${badge.label}`, badge.description);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statuses, standaloneCertifications, submissions, assessmentResults, currentStreak]);

  return (
    <LearningProgressContext.Provider
      value={{
        completedLessonIds,
        completeLesson,
        courseProgressPercent,
        submissions,
        submitAssignment,
        finalizeGrade,
        resubmitAssignment,
        assessmentResults,
        recordAssessmentResult,
        isLessonUnlocked,
        isModuleUnlocked,
        isAssignmentUnlocked,
        isFinalAssessmentUnlocked,
        isCourseUnlockedInProgram,
        outcomeAchievement,
        notifications,
        dismissNotification,
        currentStreak,
        longestStreak,
        earnedBadgeIds,
      }}
    >
      {children}
    </LearningProgressContext.Provider>
  );
}

export function useLearningProgress() {
  const ctx = useContext(LearningProgressContext);
  if (!ctx) throw new Error("useLearningProgress must be used within LearningProgressProvider");
  return ctx;
}
