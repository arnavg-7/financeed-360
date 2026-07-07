import { createContext, useContext, useState, type ReactNode } from "react";
import { DEFAULT_ORG_SETTINGS, type OrgSettings } from "../data/orgSettings";
import { makeRubricCriterion, type RubricCriterion } from "../data/learning";

export interface RubricTemplate {
  id: string;
  name: string;
  criteria: RubricCriterion[];
}

/** Seeded starter templates so the library isn't empty on first load, matching the app's convention. */
const STARTER_TEMPLATES: RubricTemplate[] = [
  {
    id: "template-standard-analysis",
    name: "Standard Analysis Rubric",
    criteria: [
      makeRubricCriterion("analysis-depth", "Analysis Depth", "The submission demonstrates thorough, well-reasoned analysis.", 25),
      makeRubricCriterion("data-accuracy", "Data Accuracy", "Figures and calculations used are accurate.", 25),
      makeRubricCriterion("clarity", "Clarity & Presentation", "The submission is clear, organized, and easy to follow.", 20),
    ],
  },
  {
    id: "template-group-collaboration",
    name: "Group Collaboration Rubric",
    criteria: [
      makeRubricCriterion("comprehensiveness", "Comprehensiveness", "The submission addresses every part of the brief.", 30),
      makeRubricCriterion("collaboration", "Collaboration & Roles", "Team members contributed clearly defined, balanced work.", 20),
      makeRubricCriterion("recommendation-quality", "Recommendation Quality", "Recommendations are realistic and well justified.", 25),
    ],
  },
];

interface AdminSettingsContextValue {
  settings: OrgSettings;
  updateSettings: (patch: Partial<OrgSettings>) => void;
  rubricTemplates: RubricTemplate[];
  addRubricTemplate: (template: RubricTemplate) => void;
  updateRubricTemplate: (id: string, patch: Partial<RubricTemplate>) => void;
}

const AdminSettingsContext = createContext<AdminSettingsContextValue | undefined>(undefined);

/**
 * Platform-wide settings the Administrator governs: default grading policy (the fallback used
 * by `computeFinalScore` when an assignment has no policy of its own), certification thresholds,
 * the AI-grading on/off switch, and a reusable rubric template library. Sits above
 * `CourseContentProvider`/`LearningProgressProvider` since those consult these settings.
 */
export function AdminSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<OrgSettings>(DEFAULT_ORG_SETTINGS);
  const [rubricTemplates, setRubricTemplates] = useState<RubricTemplate[]>(STARTER_TEMPLATES);

  function updateSettings(patch: Partial<OrgSettings>) {
    setSettings((prev) => ({ ...prev, ...patch }));
  }

  function addRubricTemplate(template: RubricTemplate) {
    setRubricTemplates((prev) => [...prev, template]);
  }

  function updateRubricTemplate(id: string, patch: Partial<RubricTemplate>) {
    setRubricTemplates((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  return (
    <AdminSettingsContext.Provider
      value={{ settings, updateSettings, rubricTemplates, addRubricTemplate, updateRubricTemplate }}
    >
      {children}
    </AdminSettingsContext.Provider>
  );
}

export function useAdminSettings() {
  const ctx = useContext(AdminSettingsContext);
  if (!ctx) throw new Error("useAdminSettings must be used within AdminSettingsProvider");
  return ctx;
}
