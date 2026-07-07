import { useState } from "react";
import { Plus, Pencil } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";
import type { LearningOutcome } from "../../data/outcomes";

function slugify(label: string): string {
  return label.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function AdminOutcomesPage() {
  const { outcomes, addOutcome, updateOutcome } = useCourseContent();
  const [editing, setEditing] = useState<LearningOutcome | "new" | null>(null);
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");

  const outcomeList = Object.values(outcomes);
  const categoryList = Array.from(new Set(outcomeList.map((o) => o.category)));

  function openNew() {
    setLabel("");
    setDescription("");
    setCategory(categoryList[0] ?? "");
    setEditing("new");
  }

  function openEdit(outcome: LearningOutcome) {
    setLabel(outcome.label);
    setDescription(outcome.description);
    setCategory(outcome.category);
    setEditing(outcome);
  }

  function save() {
    if (!label.trim()) return;
    if (editing === "new") {
      addOutcome({
        id: slugify(label) || `outcome-${Date.now()}`,
        label: label.trim(),
        description: description.trim(),
        category: category.trim() || "General",
      });
    } else if (editing) {
      updateOutcome(editing.id, { label: label.trim(), description: description.trim(), category: category.trim() });
    }
    setEditing(null);
  }

  return (
    <Shell>
      <PageHeader title="Outcomes & Competencies" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Outcomes" }]} />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Outcome Library ({outcomeList.length})</h2>
          <button
            onClick={openNew}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Plus size={15} />
            New Outcome
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-8">
          {categoryList.map((cat) => (
            <div key={cat}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-400">{cat}</h3>
              <div className="mt-3 flex flex-col gap-2">
                {outcomeList
                  .filter((o) => o.category === cat)
                  .map((outcome) => (
                    <div key={outcome.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-4">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-900">{outcome.label}</p>
                        <p className="text-xs text-slate-500">{outcome.description}</p>
                      </div>
                      <button
                        onClick={() => openEdit(outcome)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700"
                      >
                        <Pencil size={15} />
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {editing && (
        <DetailModal title={editing === "new" ? "New Outcome" : "Edit Outcome"} onClose={() => setEditing(null)}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Label</label>
              <input
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Behavioral Finance"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Category</label>
              <input
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                list="outcome-categories"
                placeholder="e.g. Analysis & Valuation"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
              <datalist id="outcome-categories">
                {categoryList.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setEditing(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={save}
                disabled={!label.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
