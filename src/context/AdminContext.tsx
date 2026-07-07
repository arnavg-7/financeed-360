import { createContext, useContext, useState, type ReactNode } from "react";
import { trainers } from "../data/trainers";
import { roster } from "../data/roster";
import { rosterKey } from "../data/rosterProgress";
import { useLearningProgress, type RubricScore } from "./LearningProgressContext";
import { useTrainer } from "./TrainerContext";

export interface GradeAuditEntry {
  submissionKey: string;
  scope: "live" | "roster";
  learnerId: string;
  courseId: string;
  assignmentId: string;
  previousScores?: RubricScore[];
  previousTotalScore?: number;
  newScores: RubricScore[];
  newTotalScore: number;
  changedBy: "admin";
  reason?: string;
  timestamp: string;
}

interface AdminContextValue {
  /** courseId -> trainerId[]. Admin-side bookkeeping only — does not drive the live Trainer portal persona. */
  courseTrainerAssignments: Record<string, string[]>;
  assignTrainerToCourse: (courseId: string, trainerId: string) => void;
  unassignTrainerFromCourse: (courseId: string, trainerId: string) => void;

  /** rosterLearnerId -> courseId[]. Admin-editable overlay; `data/roster.ts` stays the seed source of truth. */
  learnerCourseAssignments: Record<string, string[]>;
  assignLearnerToCourse: (learnerId: string, courseId: string) => void;
  unassignLearnerFromCourse: (learnerId: string, courseId: string) => void;

  /** Starts empty — only ever grows from an Admin override, never backfilled for pre-existing grades. */
  gradeAuditLog: GradeAuditEntry[];
  adminOverrideGrade: (
    scope: "live" | "roster",
    key: { learnerId: string; courseId: string; assignmentId: string },
    newScores: RubricScore[],
    reason?: string
  ) => void;
}

const AdminContext = createContext<AdminContextValue | undefined>(undefined);

function seedCourseTrainerAssignments(): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  trainers.forEach((trainer) => {
    trainer.assignedCourseIds.forEach((courseId) => {
      map[courseId] = [...(map[courseId] ?? []), trainer.id];
    });
  });
  return map;
}

function seedLearnerCourseAssignments(): Record<string, string[]> {
  return Object.fromEntries(roster.map((learner) => [learner.id, learner.enrolledCourseIds]));
}

/**
 * Owns Admin-side assignment bookkeeping (which trainers teach which courses, which learners
 * are enrolled in which courses) and — in a later phase — the grade-override audit trail.
 * Deliberately separate from `TrainerContext`/`data/trainer.ts`: assigning a new trainer here
 * does not change who's live in the Trainer portal (see `data/trainers.ts` docstring).
 */
export function AdminProvider({ children }: { children: ReactNode }) {
  const { submissions, finalizeGrade } = useLearningProgress();
  const { rosterSubmissions, finalizeRosterGrade } = useTrainer();
  const [courseTrainerAssignments, setCourseTrainerAssignments] = useState<Record<string, string[]>>(
    seedCourseTrainerAssignments
  );
  const [learnerCourseAssignments, setLearnerCourseAssignments] = useState<Record<string, string[]>>(
    seedLearnerCourseAssignments
  );
  const [gradeAuditLog, setGradeAuditLog] = useState<GradeAuditEntry[]>([]);

  function adminOverrideGrade(
    scope: "live" | "roster",
    key: { learnerId: string; courseId: string; assignmentId: string },
    newScores: RubricScore[],
    reason?: string
  ) {
    const newTotalScore = newScores.reduce((sum, s) => sum + s.points, 0);
    if (scope === "live") {
      const submissionKey = `${key.courseId}:${key.assignmentId}`;
      const existing = submissions[submissionKey];
      finalizeGrade(key.courseId, key.assignmentId, newScores, "admin-override");
      setGradeAuditLog((prev) => [
        ...prev,
        {
          submissionKey,
          scope,
          learnerId: key.learnerId,
          courseId: key.courseId,
          assignmentId: key.assignmentId,
          previousScores: existing?.scores,
          previousTotalScore: existing?.totalScore,
          newScores,
          newTotalScore,
          changedBy: "admin",
          reason,
          timestamp: new Date().toISOString(),
        },
      ]);
    } else {
      const submissionKey = rosterKey(key.learnerId, key.courseId, key.assignmentId);
      const existing = rosterSubmissions[submissionKey];
      finalizeRosterGrade(key.learnerId, key.courseId, key.assignmentId, newScores, "admin-override");
      setGradeAuditLog((prev) => [
        ...prev,
        {
          submissionKey,
          scope,
          learnerId: key.learnerId,
          courseId: key.courseId,
          assignmentId: key.assignmentId,
          previousScores: existing?.scores,
          previousTotalScore: existing?.totalScore,
          newScores,
          newTotalScore,
          changedBy: "admin",
          reason,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }

  function assignTrainerToCourse(courseId: string, trainerId: string) {
    setCourseTrainerAssignments((prev) => {
      const current = prev[courseId] ?? [];
      if (current.includes(trainerId)) return prev;
      return { ...prev, [courseId]: [...current, trainerId] };
    });
  }

  function unassignTrainerFromCourse(courseId: string, trainerId: string) {
    setCourseTrainerAssignments((prev) => ({
      ...prev,
      [courseId]: (prev[courseId] ?? []).filter((id) => id !== trainerId),
    }));
  }

  function assignLearnerToCourse(learnerId: string, courseId: string) {
    setLearnerCourseAssignments((prev) => {
      const current = prev[learnerId] ?? [];
      if (current.includes(courseId)) return prev;
      return { ...prev, [learnerId]: [...current, courseId] };
    });
  }

  function unassignLearnerFromCourse(learnerId: string, courseId: string) {
    setLearnerCourseAssignments((prev) => ({
      ...prev,
      [learnerId]: (prev[learnerId] ?? []).filter((id) => id !== courseId),
    }));
  }

  return (
    <AdminContext.Provider
      value={{
        courseTrainerAssignments,
        assignTrainerToCourse,
        unassignTrainerFromCourse,
        learnerCourseAssignments,
        assignLearnerToCourse,
        unassignLearnerFromCourse,
        gradeAuditLog,
        adminOverrideGrade,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error("useAdmin must be used within AdminProvider");
  return ctx;
}
