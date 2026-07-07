import { Sparkles } from "lucide-react";
import type { AppNotification } from "../context/LearningProgressContext";

const TIMELINE_TAGS = new Set(["Achievement", "Streak", "Certification", "Program"]);

export default function AchievementTimeline({ notifications }: { notifications: AppNotification[] }) {
  const entries = notifications.filter((n) => TIMELINE_TAGS.has(n.tag));

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <Sparkles size={32} className="text-slate-300" />
        <p className="text-sm text-slate-500">
          Your milestones — certifications, badges, and streaks — will appear here as you earn them.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {entries.map((entry, idx) => (
        <div key={entry.id} className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-sky-500" />
            {idx < entries.length - 1 && <span className="w-px flex-1 bg-slate-200" />}
          </div>
          <div className="pb-5">
            <p className="text-xs text-slate-400">
              {new Date(entry.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })}
            </p>
            <p className="text-sm font-semibold text-slate-900">{entry.title}</p>
            <p className="mt-0.5 text-sm text-slate-500">{entry.body}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
