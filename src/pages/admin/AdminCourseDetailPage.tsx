import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Plus, Pencil, BookOpen, Clock, Paperclip } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import LessonResourceInput from "../../components/LessonResourceInput";
import { useCourseContent } from "../../context/CourseContentContext";
import { useAdminSettings } from "../../context/AdminSettingsContext";
import { getLiveOutcomes } from "../../data/outcomes";
import { getCourseOutcomeIds } from "../../lib/gamification";
import { gradingModeLabel, type GradingMode } from "../../data/gradingPolicy";
import { categories, type DeliveryFormat } from "../../data/courses";
import { deliveryFormatLabel } from "../../lib/deliveryFormat";
import type { Module, Lesson, LessonType, LessonResource } from "../../data/learning";

const LESSON_TYPES: LessonType[] = ["video", "reading", "interactive", "live"];
const COURSE_GRADING_MODES: GradingMode[] = ["average", "best-of-2", "best-of-3", "pass-fail"];
const DELIVERY_FORMATS = Object.keys(deliveryFormatLabel) as DeliveryFormat[];

interface CourseMetaDraft {
  title: string;
  category: string;
  image: string;
  descriptionText: string;
  isFree: boolean;
  price: string;
  credits: number;
  certificateFee: string;
  deliveryFormat: DeliveryFormat;
  contentProvider: string;
  certificateEarned: string;
  duration: string;
  assessmentAvailable: string;
}

export default function AdminCourseDetailPage() {
  const { courseId } = useParams();
  const { courses, updateCourseMeta, getPlan, addModule, updateModule, addLesson, updateLesson } = useCourseContent();
  const { settings } = useAdminSettings();

  const [metaDraft, setMetaDraft] = useState<CourseMetaDraft | null>(null);
  const [addingModule, setAddingModule] = useState(false);
  const [editingModule, setEditingModule] = useState<Module | null>(null);
  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);
  const [editingLesson, setEditingLesson] = useState<{ moduleId: string; lesson: Lesson } | null>(null);

  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDuration, setModuleDuration] = useState("01h 00m");

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState<LessonType>("video");
  const [lessonDuration, setLessonDuration] = useState("20m");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonOutcomeIds, setLessonOutcomeIds] = useState<string[]>([]);
  const [lessonResource, setLessonResource] = useState<LessonResource | null>(null);

  const course = courseId ? courses[courseId] : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  if (!course || !plan || !courseId) {
    return <Navigate to="/admin/courses" replace />;
  }

  function openMetaEditor() {
    setMetaDraft({
      title: course!.title,
      category: course!.category,
      image: course!.image,
      descriptionText: course!.description.join("\n"),
      isFree: course!.isFree,
      price: course!.price,
      credits: course!.credits,
      certificateFee: course!.certificateFee != null ? String(course!.certificateFee) : "",
      deliveryFormat: course!.deliveryFormat,
      contentProvider: course!.contentProvider,
      certificateEarned: course!.certificateEarned,
      duration: course!.duration,
      assessmentAvailable: course!.assessmentAvailable,
    });
  }

  function patchDraft(patch: Partial<CourseMetaDraft>) {
    setMetaDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  function saveMeta() {
    if (!metaDraft) return;
    updateCourseMeta(courseId!, {
      title: metaDraft.title.trim() || course!.title,
      category: metaDraft.category,
      image: metaDraft.image.trim() || course!.image,
      description: metaDraft.descriptionText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      isFree: metaDraft.isFree,
      price: metaDraft.isFree ? "Free" : metaDraft.price.trim() || course!.price,
      credits: metaDraft.credits,
      certificateFee: metaDraft.certificateFee.trim() ? Number(metaDraft.certificateFee) : undefined,
      deliveryFormat: metaDraft.deliveryFormat,
      contentProvider: metaDraft.contentProvider.trim() || course!.contentProvider,
      certificateEarned: metaDraft.certificateEarned.trim() || course!.certificateEarned,
      duration: metaDraft.duration.trim() || course!.duration,
      assessmentAvailable: metaDraft.assessmentAvailable.trim() || course!.assessmentAvailable,
    });
    setMetaDraft(null);
  }

  function openAddModule() {
    setEditingModule(null);
    setModuleTitle("");
    setModuleDuration("01h 00m");
    setAddingModule(true);
  }

  function openEditModule(module: Module) {
    setAddingModule(false);
    setModuleTitle(module.title);
    setModuleDuration(module.duration);
    setEditingModule(module);
  }

  function closeModuleModal() {
    setAddingModule(false);
    setEditingModule(null);
    setModuleTitle("");
    setModuleDuration("01h 00m");
  }

  function saveModule() {
    if (!moduleTitle.trim()) return;
    const title = moduleTitle.trim();
    const duration = moduleDuration.trim() || "01h 00m";
    if (editingModule) {
      updateModule(courseId!, { ...editingModule, title, duration });
    } else {
      addModule(courseId!, { id: `${courseId}-m-${Date.now()}`, title, duration, lessons: [] });
    }
    closeModuleModal();
  }

  function openAddLesson(moduleId: string) {
    setEditingLesson(null);
    setLessonTitle("");
    setLessonType("video");
    setLessonDuration(""); // video duration is auto-detected on upload
    setLessonSummary("");
    setLessonOutcomeIds([]);
    setLessonResource(null);
    setAddingLessonTo(moduleId);
  }

  function openEditLesson(moduleId: string, lesson: Lesson) {
    setAddingLessonTo(null);
    setLessonTitle(lesson.title);
    setLessonType(lesson.type);
    setLessonDuration(lesson.duration);
    setLessonSummary(lesson.summary);
    setLessonOutcomeIds(lesson.outcomeIds);
    setLessonResource(lesson.resource ?? null);
    setEditingLesson({ moduleId, lesson });
  }

  function closeLessonModal() {
    setAddingLessonTo(null);
    setEditingLesson(null);
    setLessonTitle("");
    setLessonSummary("");
    setLessonOutcomeIds([]);
    setLessonResource(null);
  }

  function saveLesson() {
    const moduleId = editingLesson?.moduleId ?? addingLessonTo;
    if (!lessonTitle.trim() || !moduleId) return;
    const lesson: Lesson = {
      id: editingLesson ? editingLesson.lesson.id : `${moduleId}-l-${Date.now()}`,
      title: lessonTitle.trim(),
      type: lessonType,
      duration: lessonDuration.trim() || "20m",
      summary: lessonSummary.trim(),
      outcomeIds: lessonOutcomeIds,
      ...(lessonResource ? { resource: lessonResource } : {}),
    };
    if (editingLesson) {
      updateLesson(courseId!, moduleId, lesson);
    } else {
      addLesson(courseId!, moduleId, lesson);
    }
    closeLessonModal();
  }

  function toggleLessonOutcome(id: string) {
    setLessonOutcomeIds((prev) => (prev.includes(id) ? prev.filter((o) => o !== id) : [...prev, id]));
  }

  const courseOutcomeIds = getCourseOutcomeIds(courseId);

  return (
    <Shell>
      <PageHeader
        title={course.title}
        breadcrumbs={[
          { label: "Administrator", to: "/admin" },
          { label: "Courses", to: "/admin/courses" },
          { label: course.title },
        ]}
      />

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="text-xs font-medium text-slate-400">{course.category}</span>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">{course.title}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-500">
              {course.description[0] ?? "No description yet."}
            </p>
          </div>
          <button
            onClick={openMetaEditor}
            className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={14} />
            Edit Details
          </button>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {courseOutcomeIds.length === 0 ? (
            <span className="text-xs text-slate-400">No learning outcomes mapped yet.</span>
          ) : (
            courseOutcomeIds.map((oid) => {
              const outcome = getLiveOutcomes().find((o) => o.id === oid);
              if (!outcome) return null;
              return (
                <span key={oid} className="rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700">
                  {outcome.label}
                </span>
              );
            })
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Grading Policy</h2>
        <p className="mt-1 text-sm text-slate-500">
          Overrides the platform default for every assignment in this course, unless that assignment sets its own
          policy. Weighted grading always stays per-assignment, since its weights are tied to that assignment's
          specific rubric criteria.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <button
            onClick={() => updateCourseMeta(courseId, { gradingPolicy: undefined })}
            className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
              !course.gradingPolicy
                ? "border-[#12294f] bg-[#12294f] text-white"
                : "border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            Platform Default
          </button>
          {COURSE_GRADING_MODES.map((mode) => {
            const active = course.gradingPolicy?.mode === mode;
            return (
              <button
                key={mode}
                onClick={() => updateCourseMeta(courseId, { gradingPolicy: { ...(course.gradingPolicy ?? {}), mode } })}
                className={`rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors ${
                  active ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {gradingModeLabel[mode]}
              </button>
            );
          })}
        </div>

        {course.gradingPolicy?.mode === "pass-fail" && (
          <div className="mt-4 flex items-center gap-2">
            <label className="text-sm text-slate-600">Pass threshold</label>
            <input
              type="number"
              min={0}
              max={100}
              value={course.gradingPolicy.passThreshold ?? 60}
              onChange={(e) =>
                updateCourseMeta(courseId, {
                  gradingPolicy: { ...course.gradingPolicy!, passThreshold: Number(e.target.value) },
                })
              }
              className="w-20 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
            />
            <span className="text-sm text-slate-400">%</span>
          </div>
        )}

        <p className="mt-4 text-xs text-slate-400">
          {course.gradingPolicy
            ? `This course overrides the platform default with: ${gradingModeLabel[course.gradingPolicy.mode]}.`
            : `This course currently inherits the platform default: ${gradingModeLabel[settings.defaultGradingPolicy.mode]}.`}
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Modules &amp; Lessons</h2>
          <button
            onClick={openAddModule}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Plus size={15} />
            Add Module
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {plan.modules.length === 0 && (
            <p className="text-sm text-slate-400">No modules yet — add the first one to start structuring this course.</p>
          )}
          {plan.modules.map((module) => (
            <div key={module.id} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">{module.title}</h3>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock size={13} />
                    {module.duration}
                  </span>
                  <button
                    onClick={() => openEditModule(module)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Pencil size={12} />
                    Edit
                  </button>
                  <button
                    onClick={() => openAddLesson(module.id)}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Plus size={12} />
                    Add Lesson
                  </button>
                </div>
              </div>
              <div className="mt-2 flex flex-col gap-1.5">
                {module.lessons.length === 0 ? (
                  <p className="text-xs text-slate-400">No lessons yet.</p>
                ) : (
                  module.lessons.map((lesson) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2 text-slate-700">
                        <BookOpen size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{lesson.title}</span>
                        {lesson.resource && (
                          <span className="flex shrink-0 items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-medium text-slate-500">
                            <Paperclip size={10} />
                            <span className="max-w-[120px] truncate">{lesson.resource.name}</span>
                          </span>
                        )}
                      </span>
                      <span className="flex shrink-0 items-center gap-3">
                        <span className="text-xs capitalize text-slate-400">
                          {lesson.type} · {lesson.duration}
                        </span>
                        <button
                          onClick={() => openEditLesson(module.id, lesson)}
                          className="text-slate-400 hover:text-slate-700"
                          aria-label="Edit lesson"
                        >
                          <Pencil size={13} />
                        </button>
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {metaDraft && (
        <DetailModal
          title="Edit Course Details"
          subtitle="Everything shown on this course's card and detail page."
          onClose={() => setMetaDraft(null)}
        >
          <div className="flex flex-col gap-5">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={metaDraft.title}
                onChange={(e) => patchDraft({ title: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
              <textarea
                value={metaDraft.descriptionText}
                onChange={(e) => patchDraft({ descriptionText: e.target.value })}
                rows={4}
                placeholder="One bullet point per line"
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
              <p className="mt-1 text-xs text-slate-400">Each line becomes its own bullet on the course page.</p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Cover Image URL</label>
              <div className="flex items-center gap-3">
                <img
                  src={metaDraft.image}
                  alt="Cover preview"
                  className="h-14 w-20 shrink-0 rounded-lg border border-slate-200 object-cover"
                />
                <input
                  value={metaDraft.image}
                  onChange={(e) => patchDraft({ image: e.target.value })}
                  placeholder="https://…"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Category</label>
                <select
                  value={metaDraft.category}
                  onChange={(e) => patchDraft({ category: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                >
                  {categories
                    .filter((c) => c !== "All")
                    .map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Delivery format</label>
                <select
                  value={metaDraft.deliveryFormat}
                  onChange={(e) => patchDraft({ deliveryFormat: e.target.value as DeliveryFormat })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                >
                  {DELIVERY_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {deliveryFormatLabel[f]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Credits</label>
                <input
                  type="number"
                  min={0}
                  value={metaDraft.credits}
                  onChange={(e) => patchDraft({ credits: Number(e.target.value) })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Duration</label>
                <input
                  value={metaDraft.duration}
                  onChange={(e) => patchDraft({ duration: e.target.value })}
                  placeholder="60 Hours"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => patchDraft({ isFree: !metaDraft.isFree })}
                className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                  metaDraft.isFree
                    ? "border-[#12294f] bg-[#12294f] text-white"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {metaDraft.isFree ? "Free course" : "Paid course"}
              </button>
              {!metaDraft.isFree && (
                <input
                  value={metaDraft.price}
                  onChange={(e) => patchDraft({ price: e.target.value })}
                  placeholder="$25"
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">
                Certificate fee <span className="font-normal text-slate-400">(optional, on top of enrollment)</span>
              </label>
              <input
                type="number"
                min={0}
                value={metaDraft.certificateFee}
                onChange={(e) => patchDraft({ certificateFee: e.target.value })}
                placeholder="No extra fee"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Content provider</label>
                <input
                  value={metaDraft.contentProvider}
                  onChange={(e) => patchDraft({ contentProvider: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Certificate earned</label>
                <input
                  value={metaDraft.certificateEarned}
                  onChange={(e) => patchDraft({ certificateEarned: e.target.value })}
                  placeholder="Participation Certificate"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Assessment availability</label>
              <input
                value={metaDraft.assessmentAvailable}
                onChange={(e) => patchDraft({ assessmentAvailable: e.target.value })}
                placeholder="Available"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setMetaDraft(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveMeta}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                Save
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {(addingModule || editingModule) && (
        <DetailModal title={editingModule ? "Edit Module" : "Add Module"} onClose={closeModuleModal}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={moduleTitle}
                onChange={(e) => setModuleTitle(e.target.value)}
                placeholder="e.g. Level 1 - Introduction"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Duration</label>
              <input
                value={moduleDuration}
                onChange={(e) => setModuleDuration(e.target.value)}
                placeholder="01h 00m"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={closeModuleModal}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveModule}
                disabled={!moduleTitle.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {editingModule ? "Save Module" : "Add Module"}
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {(addingLessonTo || editingLesson) && (
        <DetailModal title={editingLesson ? "Edit Lesson" : "Add Lesson"} onClose={closeLessonModal}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={lessonTitle}
                onChange={(e) => setLessonTitle(e.target.value)}
                placeholder="e.g. Understanding Market Cycles"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Summary</label>
              <textarea
                value={lessonSummary}
                onChange={(e) => setLessonSummary(e.target.value)}
                rows={2}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Type</label>
                <select
                  value={lessonType}
                  onChange={(e) => {
                    const next = e.target.value as LessonType;
                    setLessonType(next);
                    setLessonResource(null); // resource is type-specific; clear on type change
                    // Video duration is auto-detected from the file, not typed.
                    if (next === "video") setLessonDuration("");
                    else if (!lessonDuration.trim()) setLessonDuration("20m");
                  }}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm capitalize text-slate-700 outline-none focus:border-slate-400"
                >
                  {LESSON_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Duration</label>
                <input
                  value={lessonDuration}
                  onChange={(e) => setLessonDuration(e.target.value)}
                  readOnly={lessonType === "video"}
                  placeholder={lessonType === "video" ? "Auto-detected from video" : "20m"}
                  className={`w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-slate-400 ${
                    lessonType === "video" ? "cursor-not-allowed bg-slate-50 text-slate-400" : "text-slate-700"
                  }`}
                />
                {lessonType === "video" && (
                  <p className="mt-1.5 text-xs text-slate-400">Read automatically from the uploaded video.</p>
                )}
              </div>
            </div>
            <LessonResourceInput
              key={lessonType}
              type={lessonType}
              value={lessonResource}
              onChange={setLessonResource}
              onDurationDetected={setLessonDuration}
            />

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Learning Outcomes</label>
              <div className="flex flex-wrap gap-2">
                {getLiveOutcomes().map((o) => {
                  const active = lessonOutcomeIds.includes(o.id);
                  return (
                    <button
                      key={o.id}
                      onClick={() => toggleLessonOutcome(o.id)}
                      className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active ? "border-sky-400 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                      }`}
                    >
                      {o.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={closeLessonModal}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveLesson}
                disabled={!lessonTitle.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {editingLesson ? "Save Lesson" : "Add Lesson"}
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
