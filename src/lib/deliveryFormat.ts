import {
  PlayCircle,
  BookOpen,
  Radio,
  Timer,
  MonitorPlay,
  Layers,
  type LucideIcon,
} from "lucide-react";
import type { DeliveryFormat } from "../data/courses";

export const deliveryFormatLabel: Record<DeliveryFormat, string> = {
  video: "Video-based",
  reading: "Readable material",
  live: "Live instructor-led",
  self_paced: "Self-paced",
  interactive: "Interactive",
  blended: "Blended learning",
};

export const deliveryFormatIcon: Record<DeliveryFormat, LucideIcon> = {
  video: PlayCircle,
  reading: BookOpen,
  live: Radio,
  self_paced: Timer,
  interactive: MonitorPlay,
  blended: Layers,
};

/** Tonal pill classes (bg + text) consistent with the app's chip language. */
export const deliveryFormatTone: Record<DeliveryFormat, string> = {
  video: "bg-sky-50 text-sky-600",
  reading: "bg-emerald-50 text-emerald-600",
  live: "bg-rose-50 text-rose-600",
  self_paced: "bg-amber-50 text-amber-600",
  interactive: "bg-violet-50 text-violet-600",
  blended: "bg-indigo-50 text-indigo-600",
};

/** One-line "what to expect" description surfaced on the course detail page. */
export const deliveryFormatBlurb: Record<DeliveryFormat, string> = {
  video: "Learn primarily through on-demand video lessons you can watch at your own pace.",
  reading: "Learn through curated readings, articles, and downloadable documents.",
  live: "Attend scheduled live sessions led by an instructor, with real-time interaction.",
  self_paced: "Progress freely with no locked sequence — start any lesson whenever you like.",
  interactive: "Learn by doing through hands-on interactive modules and guided activities.",
  blended: "A mix of videos, readings, live sessions, and interactive activities in one journey.",
};
