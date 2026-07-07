import { useState } from "react";
import { Plus } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import RubricBuilder, { type RubricDraftRow } from "../../components/trainer/RubricBuilder";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { makeRubricCriterion } from "../../data/learning";

export default function AdminRubricLibraryPage() {
  const { rubricTemplates, addRubricTemplate } = useAdminSettings();
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [rows, setRows] = useState<RubricDraftRow[]>([
    { id: `crit-${Date.now()}`, name: "", description: "", maxPoints: 20 },
  ]);

  function save() {
    if (!name.trim() || !rows.some((r) => r.name.trim())) return;
    addRubricTemplate({
      id: `template-${Date.now()}`,
      name: name.trim(),
      criteria: rows
        .filter((r) => r.name.trim())
        .map((r) => makeRubricCriterion(r.id, r.name.trim(), r.description.trim(), Number(r.maxPoints) || 1)),
    });
    setShowCreate(false);
    setName("");
    setRows([{ id: `crit-${Date.now()}`, name: "", description: "", maxPoints: 20 }]);
  }

  return (
    <Shell>
      <PageHeader title="Rubric Library" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Rubric Library" }]} />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Rubric Templates ({rubricTemplates.length})</h2>
            <p className="mt-1 text-sm text-slate-500">
              Reusable rubrics Trainers can start from when authoring an assignment.
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Plus size={15} />
            New Template
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {rubricTemplates.map((template) => {
            const totalPoints = template.criteria.reduce((s, c) => s + c.maxPoints, 0);
            return (
              <div key={template.id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-slate-900">{template.name}</p>
                  <span className="text-xs text-slate-400">
                    {template.criteria.length} criteria · {totalPoints} pts
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {template.criteria.map((c) => (
                    <span key={c.id} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                      {c.name}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showCreate && (
        <DetailModal title="New Rubric Template" onClose={() => setShowCreate(false)}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Template Name</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Case Study Analysis Rubric"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <RubricBuilder rows={rows} onChange={setRows} />
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!name.trim() || !rows.some((r) => r.name.trim())}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save Template
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
