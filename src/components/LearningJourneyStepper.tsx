import { Users, User, ClipboardCheck } from "lucide-react";
import type { LearningPlan } from "../data/learning";
import { computeLessonState, computeModuleState, isAssignmentUnlocked } from "../data/learning";
import type { AssignmentSubmission } from "../context/LearningProgressContext";
import { learningItemToneClasses, learningItemIcon, type LearningItemState } from "../lib/learningItemStyles";

export type StepperSelection =
  | { type: "lesson"; moduleId: string; lessonId: string }
  | { type: "assignment"; assignmentId: string }
  | { type: "final-assessment" };

interface LearningJourneyStepperProps {
  plan: LearningPlan;
  completed: Set<string>;
  submissions: Record<string, AssignmentSubmission>;
  selection: StepperSelection;
  isFinalAssessmentUnlocked: boolean;
  onSelect: (selection: StepperSelection) => void;
}

export default function LearningJourneyStepper({
  plan,
  completed,
  submissions,
  selection,
  isFinalAssessmentUnlocked,
  onSelect,
}: LearningJourneyStepperProps) {
  return (
    <div className="flex flex-col gap-5">
      {plan.modules.map((module) => {
        const moduleState = computeModuleState(plan, module.id, completed);
        const moduleAssignments = plan.assignments.filter((a) => a.releaseAfterModuleId === module.id);

        return (
          <div key={module.id}>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{module.title}</p>
              <StateIcon state={moduleState} size={14} />
            </div>

            <div className="mt-2 flex flex-col gap-1.5">
              {module.lessons.map((lesson) => {
                const state = computeLessonState(plan, module.id, lesson.id, completed);
                const isSelected =
                  selection.type === "lesson" &&
                  selection.moduleId === module.id &&
                  selection.lessonId === lesson.id;
                return (
                  <button
                    key={lesson.id}
                    disabled={state === "locked"}
                    onClick={() => onSelect({ type: "lesson", moduleId: module.id, lessonId: lesson.id })}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm ${
                      learningItemToneClasses[state]
                    } ${isSelected ? "ring-2 ring-slate-900" : ""}`}
                  >
                    <StateIcon state={state} size={16} />
                    <span className="flex-1 truncate">{lesson.title}</span>
                    <span className="shrink-0 text-xs text-slate-400">{lesson.duration}</span>
                  </button>
                );
              })}

              {moduleAssignments.map((assignment) => {
                const unlocked = isAssignmentUnlocked(plan, assignment, completed);
                const submission = submissions[`${plan.courseId}:${assignment.id}`];
                const state: LearningItemState =
                  submission?.status === "graded" ? "completed" : unlocked ? "available" : "locked";
                const isSelected = selection.type === "assignment" && selection.assignmentId === assignment.id;
                return (
                  <button
                    key={assignment.id}
                    disabled={state === "locked"}
                    onClick={() => onSelect({ type: "assignment", assignmentId: assignment.id })}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm ${
                      learningItemToneClasses[state]
                    } ${isSelected ? "ring-2 ring-slate-900" : ""}`}
                  >
                    {assignment.type === "group" ? <Users size={16} /> : <User size={16} />}
                    <span className="flex-1 truncate">{assignment.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}

      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Final Assessment</p>
        <div className="mt-2">
          <button
            disabled={!isFinalAssessmentUnlocked}
            onClick={() => onSelect({ type: "final-assessment" })}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm ${
              learningItemToneClasses[isFinalAssessmentUnlocked ? "available" : "locked"]
            } ${selection.type === "final-assessment" ? "ring-2 ring-slate-900" : ""}`}
          >
            <ClipboardCheck size={16} />
            <span className="flex-1">Course Assessment</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function StateIcon({ state, size }: { state: LearningItemState; size: number }) {
  const Icon = learningItemIcon[state];
  return <Icon size={size} />;
}
