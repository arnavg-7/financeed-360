import { getBadgeById } from "../data/badges";

export default function BadgeIconStrip({ badgeIds }: { badgeIds: string[] }) {
  if (badgeIds.length === 0) return null;

  return (
    <div className="flex items-center gap-1.5">
      {badgeIds.map((id) => {
        const badge = getBadgeById(id);
        if (!badge) return null;
        const Icon = badge.icon;
        return (
          <span
            key={id}
            title={`${badge.label} — ${badge.description}`}
            className="flex h-6 w-6 items-center justify-center rounded-full bg-sky-50 text-sky-600"
          >
            <Icon size={13} />
          </span>
        );
      })}
    </div>
  );
}
