/**
 * Simulated, deterministic integrity signals. No real code execution or plagiarism scanning —
 * these produce stable pseudo-random scores from a string seed so a submission's flags don't
 * jitter across renders. Surfaced as non-blocking hints in the Trainer's grading UI.
 */

function hash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/** 0-100 similarity-to-other-submissions score, stable per seed (e.g. a submission key). */
export function computeSimilarityScore(seed: string): number {
  return hash(`sim:${seed}`) % 101;
}

/** 0-100 simulated automated test pass rate for a coding submission, stable per seed. */
export function computeAutoTestPassRate(seed: string): number {
  // Bias toward higher pass rates (40-100) so it reads like real auto-grading.
  return 40 + (hash(`test:${seed}`) % 61);
}
