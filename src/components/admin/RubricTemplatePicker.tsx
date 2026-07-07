import { LayoutTemplate } from "lucide-react";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import type { RubricDraftRow } from "../trainer/RubricBuilder";

interface RubricTemplatePickerProps {
  onApply: (rows: RubricDraftRow[]) => void;
}

/** Lets a Trainer start a rubric from one of the Administrator's reusable templates. Additive — doesn't change RubricBuilder's contract. */
export default function RubricTemplatePicker({ onApply }: RubricTemplatePickerProps) {
  const { rubricTemplates } = useAdminSettings();

  if (rubricTemplates.length === 0) return null;

  function apply(templateId: string) {
    const template = rubricTemplates.find((t) => t.id === templateId);
    if (!template) return;
    onApply(
      template.criteria.map((c) => ({
        id: `${c.id}-${Date.now()}`,
        name: c.name,
        description: c.description,
        maxPoints: c.maxPoints,
      }))
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <LayoutTemplate size={13} />
        Start from a template:
      </span>
      {rubricTemplates.map((template) => (
        <button
          key={template.id}
          onClick={() => apply(template.id)}
          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
        >
          {template.name}
        </button>
      ))}
    </div>
  );
}
