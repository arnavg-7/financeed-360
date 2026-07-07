import type { RubricCriterion } from "./learning";
import type { ScoredAttempt } from "../context/LearningProgressContext";

export type GradingMode = "average" | "best-of-2" | "best-of-3" | "weighted" | "pass-fail";

export interface GradingPolicy {
  mode: GradingMode;
  /** criterionId -> weight, only for "weighted". Weights are relative; they need not sum to 100. */
  weights?: Record<string, number>;
  /** 0-100 percent, only for "pass-fail". */
  passThreshold?: number;
  /** Max attempts a learner may make. Best-of-N implies N; other modes default to 1. */
  maxAttempts?: number;
}

export const gradingModeLabel: Record<GradingMode, string> = {
  average: "Average of attempts",
  "best-of-2": "Best of 2 attempts",
  "best-of-3": "Best of 3 attempts",
  weighted: "Weighted by criterion",
  "pass-fail": "Pass / Fail",
};

/** How many attempts a policy permits. Falls back to the org default when the assignment has none. */
export function maxAttemptsFor(policy?: GradingPolicy, orgDefaultPolicy?: GradingPolicy): number {
  const effective = policy ?? orgDefaultPolicy;
  if (!effective) return 1;
  if (effective.mode === "best-of-2") return 2;
  if (effective.mode === "best-of-3") return 3;
  return effective.maxAttempts ?? 1;
}

function maxOf(rubric: RubricCriterion[]): number {
  return rubric.reduce((sum, c) => sum + c.maxPoints, 0);
}

/**
 * Compute a learner's final score across one or more graded attempts under a grading policy.
 * `attempts` should be ordered oldest→newest and include the latest finalized attempt.
 *
 * When the assignment has no `policy` of its own, `orgDefaultPolicy` (the Administrator's
 * platform-wide default, see `AdminSettingsContext`) is consulted before falling back to
 * `"average"` — so an org-wide policy change takes effect for every assignment that hasn't
 * been explicitly configured, without touching assignments that already have their own policy.
 */
export function computeFinalScore(
  attempts: ScoredAttempt[],
  policy: GradingPolicy | undefined,
  rubric: RubricCriterion[],
  orgDefaultPolicy?: GradingPolicy
): { totalScore: number; maxScore: number; passed?: boolean } {
  const maxScore = maxOf(rubric);
  if (attempts.length === 0) return { totalScore: 0, maxScore };

  const effectivePolicy = policy ?? orgDefaultPolicy;
  const mode = effectivePolicy?.mode ?? "average";
  const latest = attempts[attempts.length - 1];

  switch (mode) {
    case "best-of-2":
    case "best-of-3": {
      const n = mode === "best-of-2" ? 2 : 3;
      const considered = attempts.slice(-n);
      const best = considered.reduce((m, a) => Math.max(m, a.totalScore), 0);
      return { totalScore: best, maxScore };
    }
    case "average": {
      const avg = attempts.reduce((s, a) => s + a.totalScore, 0) / attempts.length;
      return { totalScore: Math.round(avg), maxScore };
    }
    case "weighted": {
      const weights = effectivePolicy?.weights ?? {};
      const totalWeight = rubric.reduce((s, c) => s + (weights[c.id] ?? 1), 0);
      if (totalWeight === 0) return { totalScore: latest.totalScore, maxScore };
      // Weighted percentage across criteria of the latest attempt, scaled back to maxScore.
      const weightedFraction = rubric.reduce((sum, c) => {
        const score = latest.scores.find((s) => s.criterionId === c.id);
        const fraction = c.maxPoints > 0 ? (score?.points ?? 0) / c.maxPoints : 0;
        return sum + fraction * (weights[c.id] ?? 1);
      }, 0) / totalWeight;
      return { totalScore: Math.round(weightedFraction * maxScore), maxScore };
    }
    case "pass-fail": {
      const pct = maxScore > 0 ? (latest.totalScore / maxScore) * 100 : 0;
      const threshold = effectivePolicy?.passThreshold ?? 60;
      return { totalScore: latest.totalScore, maxScore, passed: pct >= threshold };
    }
    default:
      return { totalScore: latest.totalScore, maxScore };
  }
}
