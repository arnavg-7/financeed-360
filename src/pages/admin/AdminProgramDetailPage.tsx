import { useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { Plus, X, ArrowUp, ArrowDown, BookOpen, GraduationCap, Layers } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";

export default function AdminProgramDetailPage() {
  const { programId } = useParams();
  const { programs, courses, getPlan, reorderProgramCourses, updateProgram } = useCourseContent();
  const [confirmPublish, setConfirmPublish] = useState(false);

  const program = programId ? programs[programId] : undefined;

  if (!program || !programId) {
    return <Navigate to="/admin/programs" replace />;
  }

  const sequencedCourses = program.courseIds.map((id) => courses[id]).filter(Boolean);
  const availableCourses = Object.values(courses).filter((c) => !program.courseIds.includes(c.id));

  function move(index: number, direction: -1 | 1) {
    const next = [...program!.courseIds];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    reorderProgramCourses(programId!, next);
  }

  function removeCourse(id: string) {
    reorderProgramCourses(programId!, program!.courseIds.filter((c) => c !== id));
  }

  function addCourse(id: string) {
    reorderProgramCourses(programId!, [...program!.courseIds, id]);
  }

  return (
    <Shell>
      <PageHeader
        title={program.title}
        breadcrumbs={[
          { label: "Administrator", to: "/admin" },
          { label: "Programs", to: "/admin/programs" },
          { label: program.title },
        ]}
      />

      <div className="flex flex-wrap items-center gap-6 rounded-2xl bg-white p-6">
        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
          <GraduationCap size={22} />
        </span>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-slate-900">{program.title}</h2>
            <span
              className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                program.status === "published"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-amber-100 text-amber-700"
              }`}
            >
              {program.status === "published" ? "Published" : "Draft"}
            </span>
          </div>
          <p className="text-sm text-slate-400">
            {sequencedCourses.length} course{sequencedCourses.length === 1 ? "" : "s"} in this learning path
          </p>
        </div>
        {program.status === "published" ? (
          <button
            onClick={() => updateProgram(programId, { status: "draft" })}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Unpublish
          </button>
        ) : (
          <button
            onClick={() => setConfirmPublish(true)}
            className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Publish
          </button>
        )}
      </div>

      {confirmPublish && (
        <DetailModal
          title="Publish this program?"
          subtitle="Once published, this program becomes visible to all learners in the Programs catalogue."
          onClose={() => setConfirmPublish(false)}
        >
          <div className="flex flex-col gap-4">
            <p className="text-sm text-slate-600">
              You're about to publish <span className="font-semibold text-slate-900">{program.title}</span> with{" "}
              {sequencedCourses.length} course{sequencedCourses.length === 1 ? "" : "s"}. Are you sure you want to
              publish now?
            </p>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setConfirmPublish(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Go Back
              </button>
              <button
                onClick={() => {
                  updateProgram(programId, { status: "published" });
                  setConfirmPublish(false);
                }}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                Yes, Publish
              </button>
            </div>
          </div>
        </DetailModal>
      )}

      <div className="rounded-2xl bg-white p-6">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Layers size={18} className="text-slate-400" />
          Course Sequence
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Learners unlock the next course once they certify or complete the previous one, in this order.
        </p>

        <div className="mt-5 flex flex-col gap-3">
          {sequencedCourses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
              No courses sequenced yet — add one from the list below.
            </div>
          ) : (
            sequencedCourses.map((course, idx) => {
              const plan = getPlan(course.id);
              return (
                <div
                  key={course.id}
                  className="flex items-center gap-4 rounded-2xl border border-slate-100 p-3 transition-colors hover:border-slate-200"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#12294f] text-xs font-semibold text-white">
                    {idx + 1}
                  </span>
                  <img
                    src={course.image}
                    alt={course.title}
                    className="h-14 w-20 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{course.title}</p>
                    <p className="text-xs text-slate-400">{course.category}</p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Layers size={11} />
                        {plan?.modules.length ?? 0} modules
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen size={11} />
                        {plan?.assignments.length ?? 0} assignments
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => move(idx, -1)}
                      disabled={idx === 0}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowUp size={15} />
                    </button>
                    <button
                      onClick={() => move(idx, 1)}
                      disabled={idx === sequencedCourses.length - 1}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <ArrowDown size={15} />
                    </button>
                    <button
                      onClick={() => removeCourse(course.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-500"
                    >
                      <X size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Add Courses</h2>
        <p className="mt-1 text-sm text-slate-500">Courses not yet part of this program.</p>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {availableCourses.length === 0 ? (
            <p className="text-sm text-slate-400">Every course is already part of this program.</p>
          ) : (
            availableCourses.map((course) => (
              <div
                key={course.id}
                className="flex items-center gap-3 rounded-2xl border border-slate-100 p-3 transition-colors hover:border-slate-200"
              >
                <img src={course.image} alt={course.title} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{course.title}</p>
                  <p className="text-xs text-slate-400">{course.category}</p>
                </div>
                <button
                  onClick={() => addCourse(course.id)}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-[#12294f] px-3 py-2 text-xs font-medium text-white hover:bg-[#0d1f3d]"
                >
                  <Plus size={13} />
                  Add
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </Shell>
  );
}
