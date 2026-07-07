import { useMemo, useState } from "react";
import { Search, SlidersHorizontal, Download, Sailboat } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import CertificateViewerModal from "../components/CertificateViewerModal";
import Toast from "../components/Toast";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { categories, courses } from "../data/courses";
import { assessmentCategories, standaloneAssessments } from "../data/assessments";
import {
  getCourseCompetencyLevel,
  getCourseBadgeIds,
  getStandaloneAssessmentBadgeIds,
  getCompetencyLevelForOutcomeIds,
  competencyLevelStyles,
  type CompetencyLevel,
} from "../lib/gamification";
import BadgeIconStrip from "../components/BadgeIconStrip";

const filterableCategories = Array.from(
  new Set([...categories.filter((category) => category !== "All"), ...assessmentCategories])
);

interface CertificateEntry {
  id: string;
  title: string;
  category: string;
  image: string;
  competencyLevel: CompetencyLevel;
  badgeIds: string[];
}

export default function CertificatesPage() {
  const { statuses, standaloneCertifications } = useEnrollment();
  const { submissions, assessmentResults, outcomeAchievement } = useLearningProgress();
  const [query, setQuery] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [pendingCategory, setPendingCategory] = useState("");
  const [appliedCategory, setAppliedCategory] = useState("");
  const [viewingCertificateId, setViewingCertificateId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const allCertificates = useMemo<CertificateEntry[]>(() => {
    const achievement = outcomeAchievement();

    const fromCourses = courses
      .filter((course) => statuses[course.id] === "certified")
      .map((course) => ({
        id: course.id,
        title: course.title,
        category: course.category,
        image: course.image,
        competencyLevel: getCourseCompetencyLevel(course.id, achievement),
        badgeIds: getCourseBadgeIds(course.id, {
          status: statuses[course.id],
          submissions,
          assessmentResults,
          outcomeAchievement: achievement,
        }),
      }));

    const fromStandalone = standaloneAssessments
      .filter((assessment) => standaloneCertifications.has(assessment.id))
      .map((assessment) => ({
        id: assessment.id,
        title: assessment.title,
        category: assessment.category,
        image: assessment.image,
        competencyLevel: getCompetencyLevelForOutcomeIds(
          Array.from(new Set(assessment.questions.flatMap((q) => q.outcomeIds ?? []))),
          achievement
        ),
        badgeIds: getStandaloneAssessmentBadgeIds(`standalone:${assessment.id}`, assessmentResults),
      }));

    return [...fromCourses, ...fromStandalone];
  }, [statuses, standaloneCertifications, submissions, assessmentResults, outcomeAchievement]);

  const filtered = allCertificates.filter((certificate) => {
    const matchesQuery = certificate.title.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = !appliedCategory || certificate.category === appliedCategory;
    return matchesQuery && matchesCategory;
  });

  return (
    <Shell>
      <PageHeader title="Certificates" />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">All Certificates</h2>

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
              {appliedCategory && (
                <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#12294f] text-[11px] font-semibold text-white">
                  1
                </span>
              )}
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-1 gap-6">
          <div className="flex-1">
            {filtered.length > 0 ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((certificate) => (
                  <div
                    key={certificate.id}
                    className="overflow-hidden rounded-xl border border-slate-100"
                  >
                    <img
                      src={certificate.image}
                      alt={certificate.title}
                      className="h-40 w-full object-cover"
                    />
                    <div className="p-5">
                      <h3 className="text-[15px] font-semibold text-slate-900">
                        {certificate.title}
                      </h3>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="text-sm text-slate-400">{certificate.category}</p>
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${competencyLevelStyles[certificate.competencyLevel]}`}
                        >
                          {certificate.competencyLevel}
                        </span>
                      </div>
                      {certificate.badgeIds.length > 0 && (
                        <div className="mt-3">
                          <BadgeIconStrip badgeIds={certificate.badgeIds} />
                        </div>
                      )}
                      <div className="mt-4 flex items-center gap-2">
                        <button
                          onClick={() => setViewingCertificateId(certificate.id)}
                          className="flex-1 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                        >
                          View
                        </button>
                        <button
                          onClick={() => setToast("🎉 Certificate Downloaded Successfully!")}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50"
                        >
                          <Download size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-24 text-center">
                <Sailboat size={40} className="text-slate-300" />
                <p className="text-base font-medium text-slate-700">No Certificates Available</p>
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
                  {filterableCategories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setPendingCategory("");
                    setAppliedCategory("");
                  }}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Reset
                </button>
                <button
                  onClick={() => {
                    setAppliedCategory(pendingCategory);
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

      {viewingCertificateId && (
        <CertificateViewerModal
          studentName="Aaron Smith"
          onClose={() => setViewingCertificateId(null)}
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </Shell>
  );
}
