import { CheckCircle2, Lock } from "lucide-react";
import { badges } from "../data/badges";

export default function BadgeGrid({ earnedBadgeIds }: { earnedBadgeIds: Set<string> }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {badges.map((badge) => {
        const earned = earnedBadgeIds.has(badge.id);
        const Icon = badge.icon;
        return (
          <div
            key={badge.id}
            className={`flex items-start gap-3 rounded-xl border p-4 ${
              earned
                ? "border-sky-400 bg-white"
                : "border-transparent bg-slate-100 opacity-60"
            }`}
          >
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                earned ? "bg-sky-50 text-sky-600" : "bg-slate-200 text-slate-500"
              }`}
            >
              <Icon size={18} />
            </span>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900">{badge.label}</p>
                {earned ? (
                  <CheckCircle2 size={16} className="shrink-0 text-sky-600" />
                ) : (
                  <Lock size={14} className="shrink-0 text-slate-400" />
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">{badge.description}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
