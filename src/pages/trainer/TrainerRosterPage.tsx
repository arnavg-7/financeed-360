import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import GroupingPanel from "../../components/trainer/GroupingPanel";
import { useTrainer } from "../../context/TrainerContext";
import { initials } from "../../data/roster";
import { getCourseById } from "../../data/courses";
import type { GroupableLearner } from "../../lib/grouping";

export default function TrainerRosterPage() {
  const { roster, rosterProgressPercent } = useTrainer();
  const [query, setQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("all");

  const avgFor = (id: string) => {
    const p = rosterProgressPercent[id] ?? {};
    const vals = Object.values(p);
    return vals.length > 0 ? Math.round(vals.reduce((s, x) => s + x, 0) / vals.length) : 0;
  };

  // Courses that actually appear in the roster — powers the course filter dropdown.
  const courseOptions = useMemo(() => {
    const ids = new Set<string>();
    roster.forEach((l) => l.enrolledCourseIds.forEach((c) => ids.add(c)));
    return Array.from(ids).map((id) => ({ id, title: getCourseById(id)?.title ?? id }));
  }, [roster]);

  const filteredRoster = useMemo(() => {
    const q = query.trim().toLowerCase();
    return roster.filter((l) => {
      const matchesQuery = !q || l.name.toLowerCase().includes(q) || l.email.toLowerCase().includes(q);
      const matchesCourse = courseFilter === "all" || l.enrolledCourseIds.includes(courseFilter);
      return matchesQuery && matchesCourse;
    });
  }, [roster, query, courseFilter]);

  const groupableLearners: GroupableLearner[] = roster.map((l) => ({
    id: l.id,
    name: l.name,
    avatarColor: l.avatarColor,
    metric: avgFor(l.id),
  }));

  return (
    <Shell>
      <PageHeader title="Learners" breadcrumbs={[{ label: "Trainer", to: "/trainer" }, { label: "Learners" }]} />
      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">
            Roster ({filteredRoster.length}
            {filteredRoster.length !== roster.length ? ` of ${roster.length}` : ""})
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
              <Search size={16} className="text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or email"
                className="w-48 text-sm text-slate-700 outline-none placeholder:text-slate-400"
              />
            </div>
            <select
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
            >
              <option value="all">All courses</option>
              {courseOptions.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="mt-4 flex flex-col gap-2">
          {filteredRoster.length === 0 && (
            <p className="py-8 text-center text-sm text-slate-400">No learners match your search.</p>
          )}
          {filteredRoster.map((learner) => {
            const progress = rosterProgressPercent[learner.id] ?? {};
            const avg =
              Object.values(progress).length > 0
                ? Math.round(
                    Object.values(progress).reduce((s, p) => s + p, 0) / Object.values(progress).length
                  )
                : 0;
            return (
              <Link
                key={learner.id}
                to={`/trainer/learners/${learner.id}`}
                className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-100 p-4 hover:bg-slate-50"
              >
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white ${learner.avatarColor}`}
                >
                  {initials(learner.name)}
                </span>
                <div className="min-w-[180px] flex-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {learner.name}
                    {learner.isLiveLearner && (
                      <span className="ml-2 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-600">
                        Live
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-slate-400">{learner.email}</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {learner.enrolledCourseIds.map((cid) => (
                    <span
                      key={cid}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600"
                    >
                      {getCourseById(cid)?.title ?? cid}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${avg}%` }} />
                  </div>
                  <span className="text-xs text-slate-400">{avg}%</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Smart Grouping</h2>
        <p className="mt-1 text-sm text-slate-500">
          Auto-organize learners into balanced teams for group assignments.
        </p>
        <div className="mt-4">
          <GroupingPanel learners={groupableLearners} />
        </div>
      </div>
    </Shell>
  );
}
