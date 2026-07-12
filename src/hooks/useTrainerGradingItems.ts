import { useMemo } from "react";
import { useCourseContent } from "../context/CourseContentContext";
import { useLearningProgress, type RubricScore } from "../context/LearningProgressContext";
import { useTrainer } from "../context/TrainerContext";
import { useAdminSettings } from "../context/AdminSettingsContext";
import { getCourseById } from "../data/courses";
import { getRosterLearnerById } from "../data/roster";
import { rosterKey } from "../data/rosterProgress";
import type { RubricCriterion, AssignmentType, SubmissionFormat, SubmissionFile } from "../data/learning";
import { formatOf } from "../lib/submissionFormat";

export interface GradingQueueItem {
  key: string;
  learnerId: string;
  learnerName: string;
  avatarColor: string;
  courseId: string;
  courseTitle: string;
  assignmentId: string;
  assignmentTitle: string;
  assignmentType: AssignmentType;
  submissionFormat: SubmissionFormat;
  rubric: RubricCriterion[];
  aiSuggestedScores: RubricScore[];
  submissionText?: string;
  submissionFiles?: SubmissionFile[];
  submissionUrl?: string;
  submittedAt?: string;
  isLive: boolean;
}

/** Every submission across the whole roster (+ the live learner) currently awaiting trainer review. */
export function useTrainerGradingItems(): GradingQueueItem[] {
  const { getPlan } = useCourseContent();
  const { submissions } = useLearningProgress();
  const { rosterSubmissions } = useTrainer();
  const { settings } = useAdminSettings();

  return useMemo<GradingQueueItem[]>(() => {
    const result: GradingQueueItem[] = [];
    const aaron = getRosterLearnerById("aaron-smith");

    Object.entries(submissions).forEach(([key, sub]) => {
      // Normally only an AI-drafted submission is ready for review. With AI-assisted
      // grading off platform-wide, a plain "submitted" item is manually gradable instead —
      // this must not change the default (AI-on) queue contents.
      const readyForManual = !settings.aiGradingEnabled && sub.status === "submitted";
      if (!(sub.status === "ai_suggested" && sub.aiSuggestedScores) && !readyForManual) return;
      const plan = getPlan(sub.courseId);
      const assignment = plan?.assignments.find((a) => a.id === sub.assignmentId);
      if (!assignment) return;
      result.push({
        key: `live:${key}`,
        learnerId: "aaron-smith",
        learnerName: aaron?.name ?? "Aaron Smith",
        avatarColor: aaron?.avatarColor ?? "bg-rose-400",
        courseId: sub.courseId,
        courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
        assignmentId: sub.assignmentId,
        assignmentTitle: assignment.title,
        assignmentType: assignment.type,
        submissionFormat: formatOf(assignment),
        rubric: assignment.rubric,
        aiSuggestedScores: sub.aiSuggestedScores ?? [],
        submissionText: sub.submissionText,
        submissionFiles: sub.submissionFiles,
        submissionUrl: sub.submissionUrl,
        submittedAt: sub.submittedAt,
        isLive: true,
      });
    });

    Object.values(rosterSubmissions).forEach((sub) => {
      if (sub.status !== "ai_suggested" || !sub.aiSuggestedScores) return;
      const plan = getPlan(sub.courseId);
      const assignment = plan?.assignments.find((a) => a.id === sub.assignmentId);
      if (!assignment) return;
      const learner = getRosterLearnerById(sub.learnerId);
      result.push({
        key: `roster:${rosterKey(sub.learnerId, sub.courseId, sub.assignmentId)}`,
        learnerId: sub.learnerId,
        learnerName: learner?.name ?? sub.learnerId,
        avatarColor: learner?.avatarColor ?? "bg-slate-400",
        courseId: sub.courseId,
        courseTitle: getCourseById(sub.courseId)?.title ?? sub.courseId,
        assignmentId: sub.assignmentId,
        assignmentTitle: assignment.title,
        assignmentType: assignment.type,
        submissionFormat: formatOf(assignment),
        rubric: assignment.rubric,
        aiSuggestedScores: sub.aiSuggestedScores,
        submissionText: sub.submissionText,
        submissionFiles: sub.submissionFiles,
        submittedAt: sub.submittedAt,
        isLive: false,
      });
    });

    return result.sort((a, b) => (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""));
  }, [submissions, rosterSubmissions, getPlan, settings.aiGradingEnabled]);
}
