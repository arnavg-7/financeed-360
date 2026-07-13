import { ArrowRight } from "lucide-react";
import { recommendedCourses } from "../data/dashboard";
import CourseCard from "./CourseCard";

export default function RecommendedCourses() {
  return (
    <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-slate-900">Recommended Courses</h2>
        <button className="flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900">
          View all
          <ArrowRight size={14} />
        </button>
      </div>
      <div className="flex flex-1 flex-col gap-5 sm:flex-row">
        {recommendedCourses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
