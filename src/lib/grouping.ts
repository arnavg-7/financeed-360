export interface GroupableLearner {
  id: string;
  name: string;
  avatarColor: string;
  /** A performance metric (e.g. avg progress %) used for balanced grouping. */
  metric: number;
}

export interface LearnerGroup {
  id: string;
  members: GroupableLearner[];
  averageMetric: number;
}

/**
 * Performance-balanced grouping: sort by metric, then snake-distribute across groups so each
 * group gets a mix of high/low performers (avoids clustering all strong learners together).
 */
export function computeIntelligentGroups(
  learners: GroupableLearner[],
  groupSize: number
): LearnerGroup[] {
  if (groupSize < 1 || learners.length === 0) return [];
  const sorted = [...learners].sort((a, b) => b.metric - a.metric);
  const groupCount = Math.ceil(sorted.length / groupSize);
  const buckets: GroupableLearner[][] = Array.from({ length: groupCount }, () => []);

  // Snake pattern: 0,1,2,...,n-1,n-1,...,1,0 so strong and weak learners interleave.
  let idx = 0;
  let forward = true;
  for (const learner of sorted) {
    buckets[idx].push(learner);
    if (forward) {
      if (idx === groupCount - 1) forward = false;
      else idx++;
    } else {
      if (idx === 0) forward = true;
      else idx--;
    }
  }

  return buckets.map((members, i) => ({
    id: `group-${i + 1}`,
    members,
    averageMetric:
      members.length > 0 ? Math.round(members.reduce((s, m) => s + m.metric, 0) / members.length) : 0,
  }));
}
