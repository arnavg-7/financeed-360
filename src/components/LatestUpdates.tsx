import { latestUpdates } from "../data/dashboard";
import { useLearningProgress } from "../context/LearningProgressContext";

const tagStyles: Record<string, string> = {
  Announcement: "bg-sky-50 text-sky-600",
  Progress: "bg-emerald-50 text-emerald-600",
  Assignment: "bg-violet-50 text-violet-600",
  Assessment: "bg-amber-50 text-amber-700",
  Certification: "bg-indigo-50 text-indigo-600",
  Program: "bg-rose-50 text-rose-600",
  Achievement: "bg-amber-50 text-amber-700",
  Streak: "bg-orange-50 text-orange-600",
};

export default function LatestUpdates() {
  const { notifications } = useLearningProgress();

  const dynamicUpdates = notifications.map((n) => ({
    id: n.id,
    tag: n.tag,
    title: n.title,
    body: n.body,
    timestamp: new Date(n.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  }));

  const staticUpdates = latestUpdates.map((u) => ({
    id: u.id,
    tag: u.tag,
    title: u.title,
    body: u.body,
    timestamp: `${u.date} | 01:27 PM`,
  }));

  const combined = [...dynamicUpdates, ...staticUpdates].slice(0, 6);

  return (
    <div className="rounded-2xl bg-white p-6">
      <h2 className="mb-4 text-lg font-semibold text-slate-900">Latest Updates</h2>
      <div className="flex max-h-[190px] flex-col gap-4 overflow-y-auto pr-1">
        {combined.map((update) => (
          <div key={update.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#12294f] text-xs font-bold text-white">
                  F
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800">FinanceEd</p>
                  <p className="text-xs text-slate-400">{update.timestamp}</p>
                </div>
              </div>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  tagStyles[update.tag] ?? "bg-slate-100 text-slate-600"
                }`}
              >
                {update.tag}
              </span>
            </div>
            <h3 className="mt-3 text-[15px] font-semibold text-slate-900">{update.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-500">{update.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
