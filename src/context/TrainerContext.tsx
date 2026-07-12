import { createContext, useContext, useState, type ReactNode } from "react";
import { roster, type RosterLearner } from "../data/roster";
import {
  seedRosterSubmissions,
  seedRosterAssessmentResults,
  rosterProgressPercent,
  rosterKey,
  type RosterSubmission,
  type RosterAssessmentResult,
} from "../data/rosterProgress";
import { getLearningPlanByCourseId } from "../data/learning";
import { getCourseById } from "../data/courses";
import { computeFinalScore } from "../data/gradingPolicy";
import { useAdminSettings } from "./AdminSettingsContext";
import type { RubricScore } from "./LearningProgressContext";

interface TrainerContextValue {
  roster: RosterLearner[];
  rosterSubmissions: Record<string, RosterSubmission>;
  rosterAssessmentResults: Record<string, RosterAssessmentResult>;
  rosterProgressPercent: Record<string, Record<string, number>>;
  /** Grade a MOCK roster learner's submission — updates trainer-side state only. */
  finalizeRosterGrade: (
    learnerId: string,
    courseId: string,
    assignmentId: string,
    scores: RubricScore[],
    finalizedBy: "ai-accepted" | "trainer-adjusted" | "admin-override",
    feedback?: string
  ) => void;
}

const TrainerContext = createContext<TrainerContextValue | undefined>(undefined);

export function TrainerProvider({ children }: { children: ReactNode }) {
  const { settings } = useAdminSettings();
  const [rosterSubmissions, setRosterSubmissions] = useState<Record<string, RosterSubmission>>(
    seedRosterSubmissions
  );
  const [rosterAssessmentResults] = useState<Record<string, RosterAssessmentResult>>(
    seedRosterAssessmentResults
  );

  function finalizeRosterGrade(
    learnerId: string,
    courseId: string,
    assignmentId: string,
    scores: RubricScore[],
    finalizedBy: "ai-accepted" | "trainer-adjusted" | "admin-override",
    feedback?: string
  ) {
    const key = rosterKey(learnerId, courseId, assignmentId);
    const plan = getLearningPlanByCourseId(courseId);
    const assignment = plan?.assignments.find((a) => a.id === assignmentId);
    if (!assignment) return;
    const rawTotal = scores.reduce((s, x) => s + x.points, 0);
    const rawMax = assignment.rubric.reduce((s, c) => s + c.maxPoints, 0);
    // Roster mock learners have no re-attempt history, but still honor the assignment's grading
    // policy (or the course's, or the org default) for modes like pass-fail that don't require
    // multiple attempts.
    const { totalScore, maxScore } = computeFinalScore(
      [{ scores, totalScore: rawTotal, maxScore: rawMax, submittedAt: new Date().toISOString() }],
      assignment.gradingPolicy,
      assignment.rubric,
      getCourseById(courseId)?.gradingPolicy ?? settings.defaultGradingPolicy
    );
    setRosterSubmissions((prev) =>
      prev[key]
        ? { ...prev, [key]: { ...prev[key], status: "graded", scores, totalScore, maxScore, finalizedBy, trainerFeedback: feedback?.trim() || undefined } }
        : prev
    );
  }

  return (
    <TrainerContext.Provider
      value={{ roster, rosterSubmissions, rosterAssessmentResults, rosterProgressPercent, finalizeRosterGrade }}
    >
      {children}
    </TrainerContext.Provider>
  );
}

export function useTrainer() {
  const ctx = useContext(TrainerContext);
  if (!ctx) throw new Error("useTrainer must be used within TrainerProvider");
  return ctx;
}
