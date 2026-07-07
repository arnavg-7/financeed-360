import { CheckCircle2, Circle, Lock, Clock, type LucideIcon } from "lucide-react";

export type LearningItemState = "completed" | "available" | "locked" | "upcoming";

export const learningItemToneClasses: Record<LearningItemState, string> = {
  completed: "border-sky-400 text-sky-600 bg-white",
  available: "border-slate-200 text-slate-700 bg-white",
  locked: "border-transparent text-slate-500 bg-slate-200 cursor-not-allowed opacity-60",
  upcoming: "border-transparent text-slate-500 bg-slate-200 cursor-not-allowed opacity-60",
};

export const learningItemIcon: Record<LearningItemState, LucideIcon> = {
  completed: CheckCircle2,
  available: Circle,
  locked: Lock,
  upcoming: Clock,
};
