import type { GradingPolicy } from "./gradingPolicy";

/**
 * Platform-wide configuration the Administrator owns. `defaultGradingPolicy.mode` is
 * intentionally restricted to modes that make sense without assignment-specific rubric
 * criteria: "weighted" needs criterion ids that only exist per-assignment, so it stays a
 * per-assignment-only option and is excluded from the org default here.
 */
export interface OrgSettings {
  defaultGradingPolicy: GradingPolicy;
  certificationThresholds: Record<string, number>;
  defaultCertificationThreshold: number;
  aiGradingEnabled: boolean;
  /** 0-100 similarity score at/above which a submission surfaces as an integrity case. */
  integritySimilarityThreshold: number;
}

export const DEFAULT_ORG_SETTINGS: OrgSettings = {
  defaultGradingPolicy: { mode: "average" },
  certificationThresholds: {},
  defaultCertificationThreshold: 60,
  aiGradingEnabled: true,
  integritySimilarityThreshold: 30,
};
