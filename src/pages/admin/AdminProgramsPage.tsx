import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";
import type { Program } from "../../data/programs";

function slugify(title: string): string {
  return title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export default function AdminProgramsPage() {
  const { programs, addProgram, courses } = useCourseContent();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const programList = Object.values(programs);
  const courseList = Object.values(courses);

  function createProgram() {
    if (!title.trim()) return;
    const program: Program = {
      id: slugify(title) || `program-${Date.now()}`,
      title: title.trim(),
      description: description.trim() || "A structured learning pathway.",
      image:
        "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=60",
      courseIds: [],
    };
    addProgram(program);
    setShowCreate(false);
    setTitle("");
    setDescription("");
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
              <img src={program.image} alt={program.title} className="h-32 w-full object-cover" />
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
        <DetailModal title="New Program" subtitle="Create a multi-course learning pathway." onClose={() => setShowCreate(false)}>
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
            <p className="text-xs text-slate-400">{courseList.length} courses available to sequence after creating.</p>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={createProgram}
                disabled={!title.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Create Program
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
