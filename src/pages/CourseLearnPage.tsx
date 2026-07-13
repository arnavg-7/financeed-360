import { useState } from "react";
import { useParams, useNavigate, Navigate, Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Paperclip, Download, Play, Radio, MousePointerClick, Link as LinkIcon, ExternalLink, FileText } from "lucide-react";
import Logo from "../components/Logo";
import LearningJourneyStepper, { type StepperSelection } from "../components/LearningJourneyStepper";
import AssignmentCard from "../components/AssignmentCard";
import VideoPlayerModal from "../components/VideoPlayerModal";
import PdfViewerModal from "../components/PdfViewerModal";
import { getCourseById } from "../data/courses";
import { type LearningPlan, type Lesson } from "../data/learning";
import { maxAttemptsFor } from "../data/gradingPolicy";
import { lessonTypeIcon, lessonTypeLabel, lessonCompleteLabel } from "../lib/lessonType";
import { useLearningProgress } from "../context/LearningProgressContext";
import { useCourseContent } from "../context/CourseContentContext";
import { useAdminSettings } from "../context/AdminSettingsContext";

/** Placeholder video used for the in-platform player until lessons carry their own links. */
const SAMPLE_VIDEO_ID = "aqz-KE-bpKQ";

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
                attemptsUsed < maxAttemptsFor(assignment.gradingPolicy, course.gradingPolicy ?? settings.defaultGradingPolicy);
              return (
                <AssignmentCard
                  key={selection.assignmentId}
                  assignment={assignment}
                  submission={submission}
                  onSubmit={(payload) => submitAssignment(course.id, selection.assignmentId!, payload)}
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
  const [openContent, setOpenContent] = useState<"video" | "pdf" | null>(null);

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
            {lessonTypeLabel[lesson.type]} • {lesson.duration}
          </p>
        </div>
      </div>

      <LessonStage
        lesson={lesson}
        onPlayVideo={() => setOpenContent("video")}
        onOpenPdf={() => setOpenContent("pdf")}
      />

      <p className="mt-5 text-sm leading-relaxed text-slate-600">{lesson.summary}</p>

      {lesson.resource && (
        <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-500">
            {lesson.resource.url ? <LinkIcon size={16} /> : <Paperclip size={16} />}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              {lesson.resource.url ? "Lesson link" : "Lesson resource"}
            </p>
            <p className="truncate text-sm font-medium text-slate-700">{lesson.resource.name}</p>
          </div>
          {lesson.resource.url ? (
            <a
              href={lesson.resource.url}
              target="_blank"
              rel="noreferrer"
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <ExternalLink size={13} />
              Open
            </a>
          ) : (
            <button
              onClick={() => setOpenContent("pdf")}
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <Download size={13} />
              Download
            </button>
          )}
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
            {lessonCompleteLabel[lesson.type]}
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

      {openContent === "video" && (
        <VideoPlayerModal
          title={lesson.title}
          subtitle={`${lessonTypeLabel[lesson.type]} • ${lesson.duration}`}
          videoId={SAMPLE_VIDEO_ID}
          onClose={() => setOpenContent(null)}
        />
      )}
      {openContent === "pdf" && (
        <PdfViewerModal
          title={lesson.title}
          intro={lesson.summary}
          meta={module.title}
          onClose={() => setOpenContent(null)}
        />
      )}
    </div>
  );
}

/** Format-adaptive "stage" — the consumption surface that changes with the lesson content type. */
function LessonStage({
  lesson,
  onPlayVideo,
  onOpenPdf,
}: {
  lesson: Lesson;
  onPlayVideo: () => void;
  onOpenPdf: () => void;
}) {
  if (lesson.type === "video") {
    return (
      <button
        onClick={onPlayVideo}
        className="group relative mt-5 flex aspect-video w-full items-center justify-center overflow-hidden rounded-xl bg-slate-900"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-90" />
        <div className="relative flex flex-col items-center gap-3 text-slate-300">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 transition-transform group-hover:scale-110 group-hover:bg-white/20">
            <Play size={28} className="ml-1 text-white" fill="currentColor" />
          </span>
          <span className="text-xs font-medium uppercase tracking-wide">Play video • {lesson.duration}</span>
        </div>
      </button>
    );
  }

  if (lesson.type === "live") {
    return (
      <div className="mt-5 rounded-xl border border-rose-100 bg-rose-50/60 p-5">
        <div className="flex items-center gap-2 text-rose-600">
          <Radio size={16} />
          <span className="text-sm font-semibold">Live instructor-led session</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Duration</p>
            <p className="font-medium text-slate-700">{lesson.duration}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-slate-400">Host</p>
            <p className="font-medium text-slate-700">Dr. Sarah Mitchell</p>
          </div>
        </div>
        <button
          onClick={onPlayVideo}
          className="mt-4 flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-rose-700"
        >
          <Radio size={15} />
          Join session
        </button>
      </div>
    );
  }

  if (lesson.type === "interactive") {
    return (
      <div className="mt-5 flex flex-col items-center gap-3 rounded-xl border border-violet-100 bg-violet-50/60 p-6 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-violet-600">
          <MousePointerClick size={22} />
        </span>
        <p className="text-sm font-medium text-slate-700">Hands-on interactive activity</p>
        <button
          onClick={onOpenPdf}
          className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
        >
          Launch activity
        </button>
      </div>
    );
  }

  // reading — a clickable document/notes card that opens the PDF viewer
  return (
    <button
      onClick={onOpenPdf}
      className="group mt-5 flex w-full items-center gap-4 rounded-xl border border-slate-100 bg-slate-50 p-5 text-left transition-colors hover:border-slate-200 hover:bg-slate-100/70"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
        <FileText size={24} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">PDF · Reading material</p>
        <p className="mt-0.5 truncate text-sm font-semibold text-slate-800">{lesson.title}</p>
        <div className="mt-2.5 space-y-1.5">
          <div className="h-2 w-full rounded bg-slate-200" />
          <div className="h-2 w-4/5 rounded bg-slate-200" />
        </div>
      </div>
      <span className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white transition-colors group-hover:bg-[#0d1f3d]">
        Open PDF
        <ArrowRight size={15} />
      </span>
    </button>
  );
}
