import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { useCourseContent } from "../../context/CourseContentContext";
import { gradingModeLabel, type GradingMode } from "../../data/gradingPolicy";

const ORG_MODES: GradingMode[] = ["average", "best-of-2", "best-of-3", "pass-fail"];

export default function AdminGradingPolicyPage() {
  const { settings, updateSettings } = useAdminSettings();
  const { courses } = useCourseContent();
  const courseList = Object.values(courses);

  return (
    <Shell>
      <PageHeader title="Grading Policy" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Grading Policy" }]} />

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Default Grading Policy</h2>
        <p className="mt-1 text-sm text-slate-500">
          Applied platform-wide to any course — and any assignment within it — that doesn't set a grading policy
          of its own. Weighted grading always stays per-assignment, since its weights are tied to that assignment's
          specific rubric criteria.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ORG_MODES.map((mode) => {
            const active = settings.defaultGradingPolicy.mode === mode;
            return (
              <button
                key={mode}
                onClick={() => updateSettings({ defaultGradingPolicy: { ...settings.defaultGradingPolicy, mode } })}
                className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  active ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {gradingModeLabel[mode]}
              </button>
            );
          })}
        </div>

        {settings.defaultGradingPolicy.mode === "pass-fail" && (
          <div className="mt-4 flex items-center gap-2">
            <label className="text-sm text-slate-600">Pass threshold</label>
            <input
              type="number"
              min={0}
              max={100}
              value={settings.defaultGradingPolicy.passThreshold ?? 60}
              onChange={(e) =>
                updateSettings({
                  defaultGradingPolicy: { ...settings.defaultGradingPolicy, passThreshold: Number(e.target.value) },
                })
              }
              className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
            />
            <span className="text-sm text-slate-400">%</span>
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Course Overrides</h2>
        <p className="mt-1 text-sm text-slate-500">
          Any course can override the platform default with its own grading policy. Open a course to set one.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          {courseList.map((course) => (
            <Link
              key={course.id}
              to={`/admin/courses/${course.id}`}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-100 p-4 hover:bg-slate-50"
            >
              <div className="min-w-[160px] flex-1">
                <p className="text-sm font-semibold text-slate-800">{course.title}</p>
                <p className="text-xs text-slate-400">{course.category}</p>
              </div>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                  course.gradingPolicy ? "bg-violet-50 text-violet-600" : "bg-slate-100 text-slate-500"
                }`}
              >
                {course.gradingPolicy ? gradingModeLabel[course.gradingPolicy.mode] : "Platform Default"}
              </span>
              <ArrowRight size={14} className="shrink-0 text-slate-400" />
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Certification Threshold</h2>
        <p className="mt-1 text-sm text-slate-500">
          The minimum overall score a learner needs on a course's final assessment to be eligible for
          certification, platform-wide.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={100}
            value={settings.defaultCertificationThreshold}
            onChange={(e) => updateSettings({ defaultCertificationThreshold: Number(e.target.value) })}
            className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
          <span className="text-sm text-slate-400">%</span>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">AI-Assisted Grading</h2>
            <p className="mt-1 text-sm text-slate-500">
              When enabled, new submissions get an AI-drafted grade for the trainer to review or adjust. When
              disabled, submissions go straight to a blank rubric for the trainer to grade manually.
            </p>
          </div>
          <button
            onClick={() => updateSettings({ aiGradingEnabled: !settings.aiGradingEnabled })}
            className={`shrink-0 rounded-xl px-5 py-2.5 text-sm font-medium transition-colors ${
              settings.aiGradingEnabled
                ? "bg-[#12294f] text-white hover:bg-[#0d1f3d]"
                : "border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {settings.aiGradingEnabled ? "Enabled" : "Disabled"}
          </button>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Integrity Threshold</h2>
        <p className="mt-1 text-sm text-slate-500">
          Submissions at or above this similarity score are surfaced as integrity cases for review.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <input
            type="number"
            min={0}
            max={100}
            value={settings.integritySimilarityThreshold}
            onChange={(e) => updateSettings({ integritySimilarityThreshold: Number(e.target.value) })}
            className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
          />
          <span className="text-sm text-slate-400">% similarity</span>
        </div>
      </div>
    </Shell>
  );
}
