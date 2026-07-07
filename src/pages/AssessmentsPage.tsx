import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, ArrowRight, Sailboat } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import AssessmentInstructionsModal from "../components/AssessmentInstructionsModal";
import {
  assessmentCategories,
  assessmentDurations,
  standaloneAssessments,
  getStandaloneAssessmentById,
} from "../data/assessments";

export default function AssessmentsPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string | null>(null);
  const selectedAssessment = selectedAssessmentId
    ? getStandaloneAssessmentById(selectedAssessmentId)
    : undefined;

  const [pendingCategory, setPendingCategory] = useState("");
  const [pendingPrice, setPendingPrice] = useState("");
  const [pendingDuration, setPendingDuration] = useState("");

  const [appliedCategory, setAppliedCategory] = useState("");
  const [appliedPrice, setAppliedPrice] = useState("");
  const [appliedDuration, setAppliedDuration] = useState("");

  const appliedFilterCount = [appliedCategory, appliedPrice, appliedDuration].filter(Boolean).length;

  const filtered = useMemo(() => {
    return standaloneAssessments.filter((assessment) => {
      const matchesQuery = assessment.title.toLowerCase().includes(query.toLowerCase());
      const matchesCategory = !appliedCategory || assessment.category === appliedCategory;
      const matchesPrice =
        !appliedPrice ||
        (appliedPrice === "Free" ? assessment.price === null : assessment.price !== null);
      const matchesDuration = !appliedDuration || assessment.duration === appliedDuration;
      return matchesQuery && matchesCategory && matchesPrice && matchesDuration;
    });
  }, [query, appliedCategory, appliedPrice, appliedDuration]);

  return (
    <Shell>
      <PageHeader title="Assessments" />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">All Assessments</h2>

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
              onClick={() => setShowFilters((prev) => !prev)}
              className="relative flex items-center gap-2 rounded-xl border border-rose-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Filters
              <SlidersHorizontal size={15} />
              {appliedFilterCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#12294f] text-[11px] font-semibold text-white">
                  {appliedFilterCount}
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-1 gap-6">
          <div className="flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((assessment) => (
                  <div
                    key={assessment.id}
                    className="overflow-hidden rounded-xl border border-slate-100"
                  >
                    <div className="relative h-40 w-full">
                      <img
                        src={assessment.image}
                        alt={assessment.title}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
                        {assessment.duration}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="text-[15px] font-semibold text-slate-900">
                        {assessment.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-400">{assessment.category}</p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
                        <span className="text-sm font-semibold text-slate-900">
                          {assessment.price === null ? "Free" : `₹ ${assessment.price}/-`}
                        </span>
                        <button
                          onClick={() => setSelectedAssessmentId(assessment.id)}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50"
                        >
                          <ArrowRight size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
                <Sailboat size={40} className="text-slate-300" />
                <p className="text-base font-medium text-slate-700">No Assessments Available</p>
              </div>
            )}
          </div>

          {showFilters && (
            <div className="w-64 shrink-0 border-l border-slate-100 pl-6">
              <h3 className="text-base font-semibold text-slate-900">Filters</h3>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-700">Category</label>
                <select
                  value={pendingCategory}
                  onChange={(e) => setPendingCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                >
                  <option value="">Select</option>
                  {assessmentCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-700">Price</label>
                <select
                  value={pendingPrice}
                  onChange={(e) => setPendingPrice(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                >
                  <option value="">Select</option>
                  <option value="Free">Free</option>
                  <option value="Paid">Paid</option>
                </select>
              </div>

              <div className="mt-4">
                <label className="mb-2 block text-sm font-medium text-slate-700">Duration</label>
                <select
                  value={pendingDuration}
                  onChange={(e) => setPendingDuration(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                >
                  <option value="">Select</option>
                  {assessmentDurations.map((duration) => (
                    <option key={duration} value={duration}>
                      {duration}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setPendingCategory("");
                    setPendingPrice("");
                    setPendingDuration("");
                    setAppliedCategory("");
                    setAppliedPrice("");
                    setAppliedDuration("");
                  }}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset
                </button>
                <button
                  onClick={() => {
                    setAppliedCategory(pendingCategory);
                    setAppliedPrice(pendingPrice);
                    setAppliedDuration(pendingDuration);
                    setShowFilters(false);
                  }}
                  className="flex-1 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedAssessment && (
        <AssessmentInstructionsModal
          title={selectedAssessment.title}
          questionCount={selectedAssessment.questions.length}
          onClose={() => setSelectedAssessmentId(null)}
          onBegin={() => navigate(`/assessments/${selectedAssessment.id}`)}
        />
      )}
    </Shell>
  );
}
