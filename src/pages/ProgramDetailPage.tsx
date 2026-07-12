import { useParams, Navigate, Link } from "react-router-dom";
import { AlertTriangle, ArrowRight } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import { getProgramById } from "../data/programs";
import { getCourseById } from "../data/courses";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { learningItemToneClasses, learningItemIcon } from "../lib/learningItemStyles";

export default function ProgramDetailPage() {
  const { id } = useParams();
  const program = id ? getProgramById(id) : undefined;
  const { statuses } = useEnrollment();
  const { isCourseUnlockedInProgram } = useLearningProgress();

  if (!program || program.status !== "published") {
    return <Navigate to="/courses" replace />;
  }

  const certifiedCount = program.courseIds.filter(
    (courseId) => statuses[courseId] === "certified" || statuses[courseId] === "completed"
  ).length;
  const programPercent = Math.round((certifiedCount / program.courseIds.length) * 100);

  return (
    <Shell>
      <PageHeader
        title={program.title}
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Courses", to: "/courses" }]}
      />

      <div className="rounded-2xl bg-white p-6">
        <div className="flex flex-col gap-6 lg:flex-row">
          <img
            src={program.image}
            alt={program.title}
            className="h-48 w-full rounded-xl object-cover lg:w-72"
          />
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-900">{program.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{program.description}</p>

            <div className="mt-5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-700">Program Progress</span>
                <span className="font-semibold text-slate-900">{programPercent}%</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-[#12294f]" style={{ width: `${programPercent}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Courses in this Program</h2>

        <div className="mt-5 flex flex-col gap-4">
          {program.courseIds.map((courseId, index) => {
            const course = getCourseById(courseId);
            if (!course) return null;
            const status = statuses[courseId];
            const isCertified = status === "certified" || status === "completed";
            const unlocked = isCourseUnlockedInProgram(program.id, courseId);
            const state = isCertified ? "completed" : unlocked ? "available" : "locked";
            const Icon = learningItemIcon[state];

            const content = (
              <div
                className={`flex items-center gap-4 rounded-xl border p-4 ${learningItemToneClasses[state]}`}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/60">
                  <Icon size={16} />
                </span>
                <img
                  src={course.image}
                  alt={course.title}
                  className="h-14 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="text-xs font-medium text-slate-400">Course {index + 1}</p>
                  <p className="text-sm font-semibold text-slate-900">{course.title}</p>
                  <p className="text-xs text-slate-400">{course.category}</p>
                </div>
                {state !== "locked" && <ArrowRight size={16} className="shrink-0 text-slate-400" />}
              </div>
            );

            return (
              <div key={courseId}>
                {state === "locked" ? (
                  content
                ) : (
                  <Link to={`/courses/${courseId}`} className="block">
                    {content}
                  </Link>
                )}
                {state === "locked" && (
                  <div className="mt-2 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-xs text-slate-500">
                    <AlertTriangle size={13} className="shrink-0 text-slate-400" />
                    Complete and certify "{getCourseById(program.courseIds[index - 1])?.title}" to unlock this
                    course.
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
