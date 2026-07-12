import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight, Check } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";
import type { Program, ProgramStatus } from "../../data/programs";

function slugify(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function AdminProgramsPage() {
  const { programs, addProgram, courses } = useCourseContent();
  const [showCreate, setShowCreate] = useState(false);
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCourseIds, setSelectedCourseIds] = useState<string[]>([]);

  const programList = Object.values(programs);
  const courseList = Object.values(courses);

  function toggleCourse(id: string) {
    setSelectedCourseIds((prev) =>
      prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id]
    );
  }

  function resetForm() {
    setConfirmPublish(false);
    setShowCreate(false);
    setTitle("");
    setDescription("");
    setSelectedCourseIds([]);
  }

  function createProgram(status: ProgramStatus) {
    if (!title.trim()) return;
    const program: Program = {
      id: slugify(title) || `program-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || "A structured learning pathway.",
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=60",
      courseIds: selectedCourseIds,
      status,
    };
    addProgram(program);
    resetForm();
  }

  return (
    <Shell>
      <PageHeader title="Programs" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Programs" }]} />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">All Programs ({programList.length})</h2>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Plus size={15} />
            New Program
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {programList.map((program) => (
            <Link
              key={program.id}
              to={`/admin/programs/${program.id}`}
              className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 hover:bg-slate-50"
            >
              <div className="relative">
                <img src={program.image} alt={program.title} className="h-32 w-full object-cover" />
                <span
                  className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                    program.status === "published"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {program.status === "published" ? "Published" : "Draft"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-[15px] font-semibold text-slate-900">{program.title}</h3>
                <p className="mt-1.5 text-xs text-slate-500">{program.courseIds.length} courses</p>
                <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-sky-600">
                  Manage sequence
                  <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {showCreate && (
        <DetailModal title="New Program" subtitle="Create a multi-course learning pathway." onClose={resetForm}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Wealth Management Professional"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">
                Link courses
                <span className="ml-2 text-xs font-normal text-slate-400">
                  {selectedCourseIds.length} of {courseList.length} selected
                </span>
              </label>
              {courseList.length === 0 ? (
                <p className="text-xs text-slate-400">No courses available yet.</p>
              ) : (
                <div className="flex max-h-56 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-200 p-2">
                  {courseList.map((course) => {
                    const checked = selectedCourseIds.includes(course.id);
                    return (
                      <button
                        key={course.id}
                        type="button"
                        onClick={() => toggleCourse(course.id)}
                        className={`flex items-center gap-3 rounded-lg border p-2 text-left transition-colors ${
                          checked ? "border-[#12294f] bg-slate-50" : "border-transparent hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            checked ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-300"
                          }`}
                        >
                          {checked && <Check size={13} />}
                        </span>
                        <img src={course.image} alt={course.title} className="h-9 w-14 shrink-0 rounded-md object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-slate-800">{course.title}</span>
                          <span className="block text-xs text-slate-400">{course.category}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
              <p className="mt-1.5 text-xs text-slate-400">You can add or reorder courses later on the program page.</p>
            </div>
            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={resetForm}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={() => createProgram("draft")}
                disabled={!title.trim()}
                className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save as Draft
              </button>
              <button
                onClick={() => setConfirmPublish(true)}
                disabled={!title.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Publish
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      {confirmPublish && (
        <DetailModal
          title="Publish this program?"
          subtitle="Once published, this program becomes visible to all learners in the Programs catalogue."
          onClose={() => setConfirmPublish(false)}
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              You're about to publish <span className="font-semibold text-slate-900">{title.trim()}</span> with{" "}
              {selectedCourseIds.length} linked course{selectedCourseIds.length === 1 ? "" : "s"}. You can still add and
              sequence its courses afterwards. Are you sure you want to publish now?
            </p>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setConfirmPublish(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Go Back
              </button>
              <button
                onClick={() => createProgram("published")}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                Yes, Publish
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
