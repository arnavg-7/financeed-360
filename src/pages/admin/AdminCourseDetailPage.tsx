import { useRef, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Plus, Pencil, BookOpen, Clock, Upload, Paperclip, Video, FileText, MousePointerClick, X } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";
import { getLiveOutcomes } from "../../data/outcomes";
import { getCourseOutcomeIds } from "../../lib/gamification";
import type { Module, Lesson, LessonType, LessonResource } from "../../data/learning";

const LESSON_TYPES: LessonType[] = ["video", "reading", "interactive"];

/** Type-adaptive upload config. No backend, so we only capture the chosen file's name. */
const RESOURCE_CONFIG: Record<LessonType, { label: string; hint: string; accept: string; Icon: typeof Video }> = {
  video: { label: "Upload video", hint: "MP4, MOV or a streaming link file", accept: "video/*", Icon: Video },
  reading: { label: "Upload document", hint: "PDF, DOC or DOCX", accept: ".pdf,.doc,.docx,.txt", Icon: FileText },
  interactive: { label: "Upload resource", hint: "Any interactive package or file", accept: "*", Icon: MousePointerClick },
};

export default function AdminCourseDetailPage() {
  const { courseId } = useParams();
  const { courses, updateCourseMeta, getPlan, addModule, addLesson } = useCourseContent();

  const [editingMeta, setEditingMeta] = useState(false);
  const [addingModule, setAddingModule] = useState(false);
  const [addingLessonTo, setAddingLessonTo] = useState<string | null>(null);

  const [titleDraft, setTitleDraft] = useState("");
  const [descriptionDraft, setDescriptionDraft] = useState("");

  const [moduleTitle, setModuleTitle] = useState("");
  const [moduleDuration, setModuleDuration] = useState("01h 00m");

  const [lessonTitle, setLessonTitle] = useState("");
  const [lessonType, setLessonType] = useState<LessonType>("video");
  const [lessonDuration, setLessonDuration] = useState("20m");
  const [lessonSummary, setLessonSummary] = useState("");
  const [lessonOutcomeIds, setLessonOutcomeIds] = useState<string[]>([]);
  const [lessonResource, setLessonResource] = useState<LessonResource | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const course = courseId ? courses[courseId] : undefined;
  const plan = courseId ? getPlan(courseId) : undefined;

  if (!course || !plan || !courseId) {
    return <Navigate to="/admin/courses" replace />;
  }

  function openMetaEditor() {
    setTitleDraft(course!.title);
    setDescriptionDraft(course!.description[0] ?? "");
    setEditingMeta(true);
  }

  function saveMeta() {
    updateCourseMeta(courseId!, {
      title: titleDraft.trim() || course!.title,
      description: descriptionDraft.trim() ? [descriptionDraft.trim()] : course!.description,
    });
    setEditingMeta(false);
  }

  function saveModule() {
    if (!moduleTitle.trim()) return;
    const module: Module = {
      id: `${courseId}-m-${Date.now()}`,
      title: moduleTitle.trim(),
      duration: moduleDuration.trim() || "01h 00m",
      lessons: [],
    };
    addModule(courseId!, module);
    setAddingModule(false);
    setModuleTitle("");
    setModuleDuration("01h 00m");
  }

  function saveLesson() {
    if (!lessonTitle.trim() || !addingLessonTo) return;
    const lesson: Lesson = {
      id: `${addingLessonTo}-l-${Date.now()}`,
      title: lessonTitle.trim(),
      type: lessonType,
      duration: lessonDuration.trim() || "20m",
      summary: lessonSummary.trim(),
      outcomeIds: lessonOutcomeIds,
      ...(lessonResource ? { resource: lessonResource } : {}),
    };
    addLesson(courseId!, addingLessonTo, lesson);
    setAddingLessonTo(null);
    setLessonTitle("");
    setLessonSummary("");
    setLessonOutcomeIds([]);
    setLessonResource(null);
  }

  function onResourcePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setLessonResource({ name: file.name, kind: lessonType });
    // Reset the input so re-picking the same file still fires onChange.
    e.target.value = "";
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
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Modules &amp; Lessons</h2>
          <button
            onClick={() => setAddingModule(true)}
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
                    onClick={() => setAddingLessonTo(module.id)}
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
                      <span className="shrink-0 text-xs capitalize text-slate-400">
                        {lesson.type} · {lesson.duration}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {editingMeta && (
        <DetailModal title="Edit Course Details" onClose={() => setEditingMeta(false)}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
              <textarea
                value={descriptionDraft}
                onChange={(e) => setDescriptionDraft(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setEditingMeta(false)}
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

      {addingModule && (
        <DetailModal title="Add Module" onClose={() => setAddingModule(false)}>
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
                onClick={() => setAddingModule(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveModule}
                disabled={!moduleTitle.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add Module
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {addingLessonTo && (
        <DetailModal title="Add Lesson" onClose={() => setAddingLessonTo(null)}>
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
                    setLessonType(e.target.value as LessonType);
                    setLessonResource(null); // resource is type-specific; clear on type change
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
                  placeholder="20m"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">
                {RESOURCE_CONFIG[lessonType].label}
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept={RESOURCE_CONFIG[lessonType].accept}
                onChange={onResourcePicked}
                className="hidden"
              />
              {lessonResource ? (
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
                  <Paperclip size={14} className="shrink-0 text-slate-400" />
                  <span className="flex-1 truncate text-sm text-slate-700">{lessonResource.name}</span>
                  <button
                    onClick={() => setLessonResource(null)}
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-rose-500"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-500 hover:border-slate-400 hover:bg-slate-50"
                >
                  <Upload size={15} />
                  {RESOURCE_CONFIG[lessonType].label}
                </button>
              )}
              <p className="mt-1.5 text-xs text-slate-400">{RESOURCE_CONFIG[lessonType].hint}</p>
            </div>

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
                onClick={() => setAddingLessonTo(null)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={saveLesson}
                disabled={!lessonTitle.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Add Lesson
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
