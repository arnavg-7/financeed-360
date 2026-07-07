import { useState } from "react";
import { useParams, useNavigate, Navigate, Link } from "react-router-dom";
import { CheckCircle2, PlayCircle, BookOpen, MonitorPlay, ArrowRight, Paperclip, Download } from "lucide-react";
import Logo from "../components/Logo";
import LearningJourneyStepper, { type StepperSelection } from "../components/LearningJourneyStepper";
import AssignmentCard from "../components/AssignmentCard";
import { getCourseById } from "../data/courses";
import { type LearningPlan, type LessonType } from "../data/learning";
import { maxAttemptsFor } from "../data/gradingPolicy";
import { useLearningProgress } from "../context/LearningProgressContext";
import { useCourseContent } from "../context/CourseContentContext";
import { useAdminSettings } from "../context/AdminSettingsContext";

const lessonTypeIcon: Record<LessonType, typeof PlayCircle> = {
  video: PlayCircle,
  reading: BookOpen,
  interactive: MonitorPlay,
};

function findDefaultSelection(
  plan: LearningPlan | undefined,
  completed: Set<string>
): StepperSelection {
  if (!plan) return { type: "final-assessment" };
  for (const module of plan.modules) {
    for (const lesson of module.lessons) {
      if (!completed.has(lesson.id)) {
        return { type: "lesson", moduleId: module.id, lessonId: lesson.id };
      }
    }
  }
  return { type: "final-assessment" };
}

export default function CourseLearnPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPlan } = useCourseContent();
  const { settings } = useAdminSettings();
  const course = id ? getCourseById(id) : undefined;
  const plan = id ? getPlan(id) : undefined;
  const {
    completedLessonIds,
    completeLesson,
    courseProgressPercent,
    submissions,
    submitAssignment,
    resubmitAssignment,
    isFinalAssessmentUnlocked,
  } = useLearningProgress();

  const completed = (id && completedLessonIds[id]) || new Set<string>();
  const [selection, setSelection] = useState<StepperSelection>(() => findDefaultSelection(plan, completed));

  if (!course || !plan) {
    return <Navigate to="/courses" replace />;
  }

  const progressPercent = courseProgressPercent(course.id);
  const finalUnlocked = isFinalAssessmentUnlocked(course.id);

  return (
    <div className="min-h-screen bg-[#eef1f5] p-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
        <div className="flex items-center justify-between rounded-2xl bg-white px-8 py-5">
          <Logo />
          <button
            onClick={() => navigate(`/courses/${course.id}`)}
            className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Exit to Course Page
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-slate-900">{course.title}</h1>
              <p className="text-sm text-slate-500">Your Learning Journey</p>
            </div>
            <span className="text-sm font-semibold text-slate-900">{progressPercent}% Complete</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#12294f] transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full shrink-0 rounded-2xl bg-white p-6 lg:w-80">
            <LearningJourneyStepper
              plan={plan}
              completed={completed}
              submissions={submissions}
              selection={selection}
              isFinalAssessmentUnlocked={finalUnlocked}
              onSelect={setSelection}
            />
          </div>

          <div className="flex-1 rounded-2xl bg-white p-6">
            {selection.type === "lesson" && (
              <LessonView
                courseId={course.id}
                moduleId={selection.moduleId}
                lessonId={selection.lessonId}
                plan={plan}
                completed={completed}
                onComplete={completeLesson}
                onSelect={setSelection}
              />
            )}

            {selection.type === "assignment" && (() => {
              const assignment = plan.assignments.find((a) => a.id === selection.assignmentId)!;
              const submission = submissions[`${course.id}:${selection.assignmentId}`];
              const attemptsUsed = (submission?.attemptHistory?.length ?? 0) + (submission?.status === "graded" ? 1 : 0);
              const canResubmit =
                submission?.status === "graded" &&
                attemptsUsed < maxAttemptsFor(assignment.gradingPolicy, settings.defaultGradingPolicy);
              return (
                <AssignmentCard
                  assignment={assignment}
                  submission={submission}
                  onSubmit={(note) => submitAssignment(course.id, selection.assignmentId!, note)}
                  onResubmit={canResubmit ? () => resubmitAssignment(course.id, selection.assignmentId!) : undefined}
                />
              );
            })()}

            {selection.type === "final-assessment" && (
              <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
                  <CheckCircle2 size={30} className="text-emerald-500" />
                </span>
                <h2 className="text-lg font-semibold text-slate-900">
                  {finalUnlocked ? "You're ready for the final assessment!" : "Almost there!"}
                </h2>
                <p className="max-w-md text-sm text-slate-500">
                  {finalUnlocked
                    ? "You've completed every lesson in this course. Head to the assessment to earn your certification."
                    : "Complete every lesson in this course to unlock the final assessment."}
                </p>
                {finalUnlocked && (
                  <Link
                    to={`/courses/${course.id}/assessment`}
                    className="mt-2 flex items-center gap-2 rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                  >
                    Go to Assessment
                    <ArrowRight size={16} />
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function LessonView({
  courseId,
  moduleId,
  lessonId,
  plan,
  completed,
  onComplete,
  onSelect,
}: {
  courseId: string;
  moduleId: string;
  lessonId: string;
  plan: LearningPlan;
  completed: Set<string>;
  onComplete: (courseId: string, lessonId: string) => void;
  onSelect: (selection: StepperSelection) => void;
}) {
  const module = plan.modules.find((m) => m.id === moduleId)!;
  const lesson = module.lessons.find((l) => l.id === lessonId)!;
  const isDone = completed.has(lesson.id);
  const Icon = lessonTypeIcon[lesson.type];

  function goToNext() {
    const allLessons = plan.modules.flatMap((m) => m.lessons.map((l) => ({ moduleId: m.id, lesson: l })));
    const idx = allLessons.findIndex((entry) => entry.lesson.id === lessonId);
    const next = allLessons[idx + 1];
    if (next) {
      onSelect({ type: "lesson", moduleId: next.moduleId, lessonId: next.lesson.id });
    } else {
      onSelect({ type: "final-assessment" });
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-50 text-sky-600">
          <Icon size={18} />
        </span>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{lesson.title}</h2>
          <p className="text-xs uppercase tracking-wide text-slate-400">
            {lesson.type} • {lesson.duration}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-relaxed text-slate-600">{lesson.summary}</p>

      {lesson.resource && (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
            <Paperclip size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Lesson resource</p>
            <p className="truncate text-sm font-medium text-slate-700">{lesson.resource.name}</p>
          </div>
          <button className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50">
            <Download size={13} />
            Download
          </button>
        </div>
      )}

      <div className="mt-8 flex items-center gap-3 border-t border-slate-100 pt-6">
        {isDone ? (
          <span className="flex items-center gap-2 rounded-xl bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={16} />
            Completed
          </span>
        ) : (
          <button
            onClick={() => onComplete(courseId, lesson.id)}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Mark as Complete
          </button>
        )}
        <button
          onClick={goToNext}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Next
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
