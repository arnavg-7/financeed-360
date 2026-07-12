import { PlayCircle, BookOpen, MonitorPlay, Radio, type LucideIcon } from "lucide-react";
import type { LessonType } from "../data/learning";

/** Human label for a lesson content type. */
export const lessonTypeLabel: Record<LessonType, string> = {
  video: "Video",
  reading: "Reading",
  interactive: "Interactive",
  live: "Live Session",
};

/** Icon for a lesson content type (single source of truth — reused by the player and curriculum). */
export const lessonTypeIcon: Record<LessonType, LucideIcon> = {
  video: PlayCircle,
  reading: BookOpen,
  interactive: MonitorPlay,
  live: Radio,
};

/** Tonal chip classes (bg + text) matching the app's pill language. */
export const lessonTypeTone: Record<LessonType, string> = {
  video: "bg-sky-50 text-sky-600",
  reading: "bg-emerald-50 text-emerald-600",
  interactive: "bg-violet-50 text-violet-600",
  live: "bg-rose-50 text-rose-600",
};

/** The verb shown on the "mark complete" action, adapted per content type. */
export const lessonCompleteLabel: Record<LessonType, string> = {
  video: "Mark as Watched",
  reading: "Mark as Read",
  interactive: "Complete Activity",
  live: "Mark as Attended",
};
