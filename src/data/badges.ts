import {
  Award,
  Layers,
  GraduationCap,
  Target,
  Users,
  Flame,
  Sparkles,
  Network,
  BookOpenCheck,
  type LucideIcon,
} from "lucide-react";

export interface Badge {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export const badges: Badge[] = [
  {
    id: "first-certification",
    label: "Certified",
    description: "Earn your first course certification.",
    icon: Award,
  },
  {
    id: "portfolio-builder",
    label: "Portfolio Builder",
    description: "Earn certifications in 3 or more courses.",
    icon: Layers,
  },
  {
    id: "program-graduate",
    label: "Program Graduate",
    description: "Complete every course in a learning program.",
    icon: GraduationCap,
  },
  {
    id: "precision-analyst",
    label: "Precision Analyst",
    description: "Score 100% on an assessment.",
    icon: Target,
  },
  {
    id: "collaborator",
    label: "Collaborator",
    description: "Complete and receive grading on a group assignment.",
    icon: Users,
  },
  {
    id: "streak-3",
    label: "Consistent",
    description: "Maintain a 3-day learning streak.",
    icon: Flame,
  },
  {
    id: "streak-7",
    label: "Dedicated",
    description: "Maintain a 7-day learning streak.",
    icon: Flame,
  },
  {
    id: "subject-matter-expert",
    label: "Subject Matter Expert",
    description: "Reach Expert level in any competency.",
    icon: Sparkles,
  },
  {
    id: "cross-disciplinary",
    label: "Cross-Disciplinary",
    description: "Earn certifications across 3 or more course categories.",
    icon: Network,
  },
  {
    id: "course-mastery",
    label: "Course Mastery",
    description: "Reach Proficient or higher in every competency a single course builds.",
    icon: BookOpenCheck,
  },
];

export function getBadgeById(id: string): Badge | undefined {
  return badges.find((badge) => badge.id === id);
}
