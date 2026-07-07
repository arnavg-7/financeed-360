import { mockPeers } from "../data/leaderboard";

export default function PeerLeaderboard({ yourCoursesCertified }: { yourCoursesCertified: number }) {
  const rows = [
    ...mockPeers.map((peer) => ({
      id: peer.id,
      name: peer.name,
      avatarColor: peer.avatarColor,
      coursesCertified: peer.coursesCertified,
      isYou: false,
    })),
    {
      id: "you",
      name: "You",
      avatarColor: "bg-[#12294f]",
      coursesCertified: yourCoursesCertified,
      isYou: true,
    },
  ].sort((a, b) => b.coursesCertified - a.coursesCertified);

  return (
    <div className="flex flex-col divide-y divide-slate-100">
      {rows.map((row, idx) => (
        <div key={row.id} className="flex items-center gap-3 py-3">
          <span className="w-5 shrink-0 text-sm font-semibold text-slate-400">{idx + 1}</span>
          <span
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${row.avatarColor}`}
          >
            {row.name.charAt(0)}
          </span>
          <span className="flex-1 text-sm font-medium text-slate-800">
            {row.name}
            {row.isYou && (
              <span className="ml-2 rounded-full bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-600">
                You
              </span>
            )}
          </span>
          <span className="text-sm font-semibold text-slate-900">{row.coursesCertified} certified</span>
        </div>
      ))}
    </div>
  );
}
