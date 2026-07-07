import { useMemo, useState } from "react";
import { Shuffle } from "lucide-react";
import { computeIntelligentGroups, type GroupableLearner } from "../../lib/grouping";
import { initials } from "../../data/roster";

interface GroupingPanelProps {
  learners: GroupableLearner[];
}

export default function GroupingPanel({ learners }: GroupingPanelProps) {
  const [groupSize, setGroupSize] = useState(3);
  const groups = useMemo(() => computeIntelligentGroups(learners, groupSize), [learners, groupSize]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Shuffle size={16} className="text-slate-400" />
          Performance-balanced groups (each mixes stronger and developing learners)
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-slate-600">Group size</label>
          <select
            value={groupSize}
            onChange={(e) => setGroupSize(Number(e.target.value))}
            className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
          >
            {[2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {groups.map((group) => (
          <div key={group.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900">
                {group.id.replace("group-", "Group ")}
              </p>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                avg {group.averageMetric}%
              </span>
            </div>
            <div className="mt-3 flex flex-col gap-2">
              {group.members.map((m) => (
                <div key={m.id} className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-white ${m.avatarColor}`}
                  >
                    {initials(m.name)}
                  </span>
                  <span className="flex-1 text-sm text-slate-700">{m.name}</span>
                  <span className="text-xs text-slate-400">{m.metric}%</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
