/** The faculty persona used across the Trainer portal. Distinct from the learner (Aaron Smith). */
export interface TrainerProfile {
  id: string;
  name: string;
  title: string;
  avatar: string;
  /** Course ids this trainer owns / is assigned to teach. */
  assignedCourseIds: string[];
}

export const trainer: TrainerProfile = {
  id: "trainer-sarah-mitchell",
  name: "Dr. Sarah Mitchell",
  title: "Faculty",
  avatar:
    "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=200&q=60",
  // Owns both program pathways' courses (all 7 seeded courses).
  assignedCourseIds: [
    "cfp-essentials",
    "stock-market",
    "personal-finance",
    "mutual-funds",
    "tax-planning",
    "corporate-finance",
    "hand-splinting",
  ],
};
