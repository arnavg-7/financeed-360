/**
 * Simulated, deterministic AI grading. There is no backend or model call available in this
 * demo, so — exactly like `integritySignals.ts` — this derives a stable pseudo-random result
 * from a string seed (the submission key). The result is genuinely *rubric-aware*: it scores
 * each criterion against that criterion's own level ladder, produces a varied (not flat)
 * distribution biased toward the upper levels the way a real grader's drafts cluster, and
 * writes a short rationale drawn from the matched level's descriptor. A trainer always reviews
 * and can accept or adjust it — the AI output is never a final grade on its own.
 */
import type { RubricCriterion } from "../data/learning";
import type { RubricScore } from "../context/LearningProgressContext";

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Pick a level index for one criterion. Levels are ordered best→worst (index 0 is the top
 * band), so the weighting below leans toward the top two bands while still producing spread.
 */
function pickLevelIndex(seed: string, criterionId: string, levelCount: number): number {
  const roll = hash(`ai:${seed}:${criterionId}`) % 100;
  let idx: number;
  if (roll < 35) idx = 0;
  else if (roll < 80) idx = 1;
  else if (roll < 95) idx = 2;
  else idx = 3;
  return Math.min(idx, Math.max(0, levelCount - 1));
}

export interface AiGradeResult {
  scores: RubricScore[];
  summary: string;
}

/** Produce a rubric-aware AI-drafted score for every criterion, stable for a given seed. */
export function gradeSubmissionWithAI(rubric: RubricCriterion[], seed: string): AiGradeResult {
  const scores: RubricScore[] = rubric.map((criterion) => {
    const levelIndex = pickLevelIndex(seed, criterion.id, criterion.levels.length);
    const level = criterion.levels[levelIndex] ?? criterion.levels[0];
    return {
      criterionId: criterion.id,
      levelIndex,
      points: level.points,
      feedback: level.descriptor,
    };
  });
  return { scores, summary: summarizeAiGrade(rubric, scores) };
}

/** A one-line, deterministic summary of an AI draft — strongest/weakest criteria + total. */
export function summarizeAiGrade(rubric: RubricCriterion[], scores: RubricScore[]): string {
  if (rubric.length === 0 || scores.length === 0) return "";
  const total = scores.reduce((sum, s) => sum + s.points, 0);
  const max = rubric.reduce((sum, c) => sum + c.maxPoints, 0);
  const pct = max > 0 ? Math.round((total / max) * 100) : 0;

  const byId = new Map(scores.map((s) => [s.criterionId, s]));
  const ranked = [...rubric].sort(
    (a, b) => (byId.get(a.id)?.levelIndex ?? 0) - (byId.get(b.id)?.levelIndex ?? 0)
  );
  const strongest = ranked[0];
  const weakest = ranked[ranked.length - 1];

  const base = `AI reviewed this submission against ${rubric.length} rubric criteria and suggests ${total}/${max} points (${pct}%).`;
  if (ranked.length < 2 || strongest.id === weakest.id) {
    return `${base} Strongest on ${strongest.name}.`;
  }
  const weakLevel = byId.get(weakest.id)?.levelIndex ?? 0;
  if (weakLevel <= 1) {
    return `${base} Consistently strong — best on ${strongest.name}.`;
  }
  return `${base} Strongest on ${strongest.name}; review ${weakest.name} before finalizing.`;
}
