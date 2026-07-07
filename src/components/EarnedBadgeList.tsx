import { getBadgeById } from "../data/badges";

export default function EarnedBadgeList({ badgeIds }: { badgeIds: string[] }) {
  if (badgeIds.length === 0) return null;

  return (
    <div className="flex max-h-44 flex-col gap-2 overflow-y-auto pr-1">
      {badgeIds.map((id) => {
        const badge = getBadgeById(id);
        if (!badge) return null;
        const Icon = badge.icon;
        return (
          <div
            key={id}
            title={badge.description}
            className="flex items-center gap-2.5 rounded-xl border border-sky-100 bg-sky-50/60 px-3 py-2"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-sky-600">
              <Icon size={16} />
            </span>
            <span className="text-sm font-medium text-slate-800">{badge.label}</span>
          </div>
        );
      })}
    </div>
  );
}
