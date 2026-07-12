import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import CourseCard from "../components/CourseCard";
import ProgramCard from "../components/ProgramCard";
import { categories, getLiveCourses, type DeliveryFormat } from "../data/courses";
import { getLivePrograms } from "../data/programs";
import { useEnrollment } from "../context/EnrollmentContext";
import { deliveryFormatLabel, deliveryFormatIcon } from "../lib/deliveryFormat";

type Tab = "all" | "mine" | "programs";

const deliveryFormats = Object.keys(deliveryFormatLabel) as DeliveryFormat[];

export default function CoursesPage() {
  const [tab, setTab] = useState<Tab>("all");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeFormat, setActiveFormat] = useState<DeliveryFormat | "all">("all");
  const [showFilters, setShowFilters] = useState(false);
  const [query, setQuery] = useState("");
  const { statuses } = useEnrollment();
  const courses = getLiveCourses();
  const programs = getLivePrograms().filter((program) => program.status === "published");

  const filtered = useMemo(() => {
    return courses.filter((course) => {
      const matchesCategory = activeCategory === "All" || course.category === activeCategory;
      const matchesFormat = activeFormat === "all" || course.deliveryFormat === activeFormat;
      const matchesQuery = course.title.toLowerCase().includes(query.toLowerCase());
      const matchesTab = tab === "all" || Boolean(statuses[course.id]);
      return matchesCategory && matchesFormat && matchesQuery && matchesTab;
    });
  }, [courses, activeCategory, activeFormat, query, tab, statuses]);

  return (
    <Shell>
      <PageHeader
        title="Certified Financial Planning Essentials"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Courses" }]}
      />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6 border-b border-transparent">
            <button
              onClick={() => setTab("all")}
              className={`pb-2 text-[15px] ${
                tab === "all"
                  ? "border-b-2 border-slate-900 font-semibold text-slate-900"
                  : "text-slate-400"
              }`}
            >
              All Courses
            </button>
            <button
              onClick={() => setTab("mine")}
              className={`pb-2 text-[15px] ${
                tab === "mine"
                  ? "border-b-2 border-slate-900 font-semibold text-slate-900"
                  : "text-slate-400"
              }`}
            >
              My Courses
            </button>
            <button
              onClick={() => setTab("programs")}
              className={`pb-2 text-[15px] ${
                tab === "programs"
                  ? "border-b-2 border-slate-900 font-semibold text-slate-900"
                  : "text-slate-400"
              }`}
            >
              Programs
            </button>
          </div>

          {tab !== "programs" && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
                <Search size={16} className="text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search"
                  className="w-40 text-sm text-slate-700 outline-none placeholder:text-slate-400"
                />
              </div>
              <button
                onClick={() => setShowFilters((v) => !v)}
                className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                  showFilters || activeFormat !== "all"
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                Filters
                <SlidersHorizontal size={15} />
              </button>
            </div>
          )}
        </div>

        {tab === "programs" ? (
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {programs.map((program) => (
              <ProgramCard key={program.id} program={program} />
            ))}
          </div>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap gap-3">
              {categories.map((category) => {
                const active = category === activeCategory;
                return (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                        active ? "border-white" : "border-slate-300"
                      }`}
                    >
                      {active && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                    {category}
                  </button>
                );
              })}
            </div>

            {showFilters && (
              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3">
                <span className="mr-1 text-xs font-medium uppercase tracking-wide text-slate-400">
                  Delivery format
                </span>
                <FormatChip label="All formats" active={activeFormat === "all"} onClick={() => setActiveFormat("all")} />
                {deliveryFormats.map((f) => {
                  const Icon = deliveryFormatIcon[f];
                  return (
                    <FormatChip
                      key={f}
                      label={deliveryFormatLabel[f]}
                      icon={<Icon size={13} />}
                      active={activeFormat === f}
                      onClick={() => setActiveFormat(f)}
                    />
                  );
                })}
              </div>
            )}

            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
              {filtered.length === 0 && (
                <p className="col-span-full py-12 text-center text-sm text-slate-400">
                  {tab === "mine" ? "You haven't enrolled in any courses yet." : "No courses match your search."}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </Shell>
  );
}

function FormatChip({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon?: React.ReactNode;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
        active ? "border-slate-900 bg-white text-slate-900" : "border-slate-200 text-slate-500 hover:bg-white"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
