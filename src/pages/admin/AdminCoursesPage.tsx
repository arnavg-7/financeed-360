import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, ArrowRight } from "lucide-react";
import Shell from "../../components/Shell";
import PageHeader from "../../components/PageHeader";
import DetailModal from "../../components/DetailModal";
import { useCourseContent } from "../../context/CourseContentContext";
import { categories } from "../../data/courses";
import type { CourseDetail, DeliveryFormat } from "../../data/courses";
import { deliveryFormatLabel } from "../../lib/deliveryFormat";

const deliveryFormats = Object.keys(deliveryFormatLabel) as DeliveryFormat[];
const DEFAULT_COURSE_IMAGE =
  "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=60";

function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export default function AdminCoursesPage() {
  const { courses, addCourse, getPlan } = useCourseContent();
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(categories[1] ?? "Financial Planning");
  const [description, setDescription] = useState("");
  const [isFree, setIsFree] = useState(false);
  const [price, setPrice] = useState("$25");
  const [credits, setCredits] = useState(2);
  const [deliveryFormat, setDeliveryFormat] = useState<DeliveryFormat>("self_paced");
  const [image, setImage] = useState("");

  const courseList = Object.values(courses);

  function createCourse() {
    if (!title.trim()) return;
    const id = slugify(title) || `course-${Date.now()}`;
    const course: CourseDetail = {
      id,
      category,
      image: image.trim() || DEFAULT_COURSE_IMAGE,
      credits,
      isFree,
      deliveryFormat,
      title: title.trim(),
      lessons: 0,
      mockAssessments: "N/A",
      gradedAssessments: "N/A",
      certification: "Participation Certificate",
      price: isFree ? "Free" : price,
      contentProvider: "FinanceED 360",
      certificateEarned: "Participation Certificate",
      duration: "TBD",
      assessmentAvailable: "Available",
      description: description.trim() ? [description.trim()] : [],
      learningObjectives: [],
      reasonsToEnroll: [],
      idealParticipants: [],
      skills: [],
      faqs: [],
      assessmentQuestions: [],
    };
    addCourse(course);
    setShowCreate(false);
    setTitle("");
    setDescription("");
    setIsFree(false);
    setPrice("$25");
    setCredits(2);
    setDeliveryFormat("self_paced");
    setImage("");
  }

  return (
    <Shell>
      <PageHeader title="Courses" breadcrumbs={[{ label: "Administrator", to: "/admin" }, { label: "Courses" }]} />

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">All Courses ({courseList.length})</h2>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-1.5 rounded-xl bg-[#12294f] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <Plus size={15} />
            New Course
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {courseList.map((course) => {
            const plan = getPlan(course.id);
            return (
              <Link
                key={course.id}
                to={`/admin/courses/${course.id}`}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-100 hover:bg-slate-50"
              >
                <img src={course.image} alt={course.title} className="h-32 w-full object-cover" />
                <div className="flex flex-1 flex-col p-5">
                  <span className="text-xs font-medium text-slate-400">{course.category}</span>
                  <h3 className="mt-1 text-[15px] font-semibold text-slate-900">{course.title}</h3>
                  <div className="mt-3 flex items-center gap-3 text-xs text-slate-500">
                    <span>{plan?.modules.length ?? 0} modules</span>
                    <span>·</span>
                    <span>{plan?.assignments.length ?? 0} assignments</span>
                  </div>
                  <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-sky-600">
                    Manage course
                    <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {showCreate && (
        <DetailModal title="New Course" subtitle="Create a new course in the catalog." onClose={() => setShowCreate(false)}>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Introduction to Cryptocurrency"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
                placeholder="What this course covers..."
                className="w-full resize-none rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">
                Cover Image URL <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Defaults to a stock photo — you can change it later"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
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
                <label className="mb-1.5 block text-sm font-medium text-slate-800">Credits</label>
                <input
                  type="number"
                  min={1}
                  value={credits}
                  onChange={(e) => setCredits(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-800">Delivery format</label>
              <select
                value={deliveryFormat}
                onChange={(e) => setDeliveryFormat(e.target.value as DeliveryFormat)}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
              >
                {deliveryFormats.map((f) => (
                  <option key={f} value={f}>
                    {deliveryFormatLabel[f]}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsFree(!isFree)}
                className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors ${
                  isFree ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {isFree ? "Free course" : "Paid course"}
              </button>
              {!isFree && (
                <input
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="$25"
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                />
              )}
            </div>
            <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                onClick={() => setShowCreate(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={createCourse}
                disabled={!title.trim()}
                className="rounded-xl bg-[#12294f] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Create Course
              </button>
            </div>
          </div>
        </DetailModal>
      )}
    </Shell>
  );
}
