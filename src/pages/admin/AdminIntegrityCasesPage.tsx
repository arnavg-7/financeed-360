import { ShieldAlert } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useCourseContent } from "../../context/CourseContentContext";
import { useLearningProgress } from "../../context/LearningProgressContext";
import { useTrainer } from "../../context/TrainerContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { computeIntegrityCases } from "../../lib/adminAnalytics";

export default function AdminIntegrityCasesPage() {
  const { getPlan } = useCourseContent();
  const { submissions } = useLearningProgress();
  const { rosterSubmissions } = useTrainer();
  const { settings } = useAdminSettings();

  const cases = computeIntegrityCases(submissions, rosterSubmissions, getPlan, settings.integritySimilarityThreshold);

  return (
    <Shell>
      <PageHeader
        title="Integrity Cases"
        breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Integrity Cases" }]}
      />

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Flagged Submissions ({cases.length})</h2>
            <p className="mt-1 text-sm text-slate-500">
              Submissions at or above the {settings.integritySimilarityThreshold}% similarity threshold, platform-wide.
              Same deterministic signal shown in the Trainer's grading panel — not real plagiarism scanning.
            </p>
          </div>
        </div>

        {cases.length === 0 ? (
          <p className="mt-6 text-sm text-slate-400">No submissions above the threshold right now.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-2">
            {cases.map((c) => (
              <div key={c.key} className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                  <ShieldAlert size={16} />
                </span>
                <div className="min-w-[200px] flex-1">
                  <p className="text-sm font-semibold text-slate-900">{c.learnerName}</p>
                  <p className="text-xs text-slate-400">
                    {c.courseTitle} · {c.assignmentTitle}
                    {c.scope === "live" && <span className="ml-1.5 text-emerald-600">· Live</span>}
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                  {c.similarityScore}% similarity
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    c.status === "graded" ? "bg-emerald-50 text-emerald-600" : "bg-sky-50 text-sky-700"
                  }`}
                >
                  {c.status === "graded" ? "Graded" : "Pending review"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
