import { trainer, type TrainerProfile } from "./trainer";

export type { TrainerProfile };

/**
 * The plural trainer roster Admin manages (course/program assignment). Distinct from the
 * singular `data/trainer.ts` export, which is what actually drives the live Trainer portal's
 * identity/nav — that stays pinned to Dr. Sarah Mitchell regardless of what Admin assigns here.
 * No live multi-trainer login/switching exists in this phase; this is admin-side bookkeeping.
 */
export const trainers: TrainerProfile[] = [
  trainer,
  {
    id: "trainer-marcus-webb",
    name: "Marcus Webb",
    title: "Faculty",
    avatar:
      "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=200&q=60",
    assignedCourseIds: [],
  },
  {
    id: "trainer-priya-desai",
    name: "Priya Desai",
    title: "Faculty",
    avatar:
      "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=200&q=60",
    assignedCourseIds: [],
  },
  {
    id: "trainer-james-oduya",
    name: "James Oduya",
    title: "Faculty",
    avatar:
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=60",
    assignedCourseIds: [],
  },
];

export function getTrainerById(id: string): TrainerProfile | undefined {
  return trainers.find((t) => t.id === id);
}
