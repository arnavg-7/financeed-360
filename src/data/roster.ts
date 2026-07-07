/**
 * The Trainer's learner roster. These are mock learners used to give the Trainer portal
 * realistic volume in grading queues, analytics, and grouping. They are DELIBERATELY separate
 * from the one real/live learner state (EnrollmentContext/LearningProgressContext).
 *
 * The roster includes an entry for the real learner, "aaron-smith", flagged `isLiveLearner`.
 * Drilling into that entry reads/writes the REAL contexts; every other entry reads/writes the
 * trainer-only mock state in TrainerContext. This is the single seam where "real" and "mock" meet.
 */
export interface RosterLearner {
  id: string;
  name: string;
  avatarColor: string;
  email: string;
  enrolledCourseIds: string[];
  /** True only for the real learner whose data lives in the live learner contexts. */
  isLiveLearner?: boolean;
}

const AVATAR_COLORS = [
  "bg-rose-400",
  "bg-sky-400",
  "bg-amber-400",
  "bg-emerald-400",
  "bg-violet-400",
  "bg-indigo-400",
  "bg-teal-400",
  "bg-orange-400",
  "bg-pink-400",
  "bg-cyan-400",
];

function emailFor(name: string): string {
  return `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@financeed360.com`;
}

interface Seed {
  id: string;
  name: string;
  courses: string[];
  isLiveLearner?: boolean;
}

// Course id shorthands
const CFP = "cfp-essentials";
const STOCK = "stock-market";
const PF = "personal-finance";
const MF = "mutual-funds";
const TAX = "tax-planning";
const CORP = "corporate-finance";

const seeds: Seed[] = [
  { id: "aaron-smith", name: "Aaron Smith", courses: [PF, TAX, CFP], isLiveLearner: true },
  // Reuse the cohort names that already appear in group assignments & the leaderboard.
  { id: "priya-nair", name: "Priya Nair", courses: [CFP, STOCK, CORP] },
  { id: "marcus-lee", name: "Marcus Lee", courses: [CFP, MF] },
  { id: "elena-ruiz", name: "Elena Ruiz", courses: [CFP, STOCK, TAX] },
  { id: "james-okoro", name: "James Okoro", courses: [CFP, STOCK] },
  { id: "sofia-almeida", name: "Sofia Almeida", courses: [STOCK, CORP] },
  { id: "liam-chen", name: "Liam Chen", courses: [CFP, MF, TAX] },
  { id: "nadia-hassan", name: "Nadia Hassan", courses: [CFP, PF] },
  { id: "tom-becker", name: "Tom Becker", courses: [STOCK, CORP, MF] },
  { id: "aisha-khan", name: "Aisha Khan", courses: [CFP, TAX] },
  { id: "diego-morales", name: "Diego Morales", courses: [CFP, STOCK] },
  { id: "hannah-white", name: "Hannah White", courses: [MF, PF] },
  { id: "ravi-patel", name: "Ravi Patel", courses: [CFP, CORP] },
  { id: "grace-kim", name: "Grace Kim", courses: [CFP, STOCK, MF] },
  { id: "omar-farouk", name: "Omar Farouk", courses: [STOCK, TAX] },
  { id: "lucia-rossi", name: "Lucia Rossi", courses: [CFP, PF, TAX] },
];

export const roster: RosterLearner[] = seeds.map((seed, index) => ({
  id: seed.id,
  name: seed.name,
  avatarColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
  email: emailFor(seed.name),
  enrolledCourseIds: seed.courses,
  isLiveLearner: seed.isLiveLearner,
}));

export function getRosterLearnerById(id: string) {
  return roster.find((learner) => learner.id === id);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
