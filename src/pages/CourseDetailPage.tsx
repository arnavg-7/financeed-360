import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation, Navigate, Link } from "react-router-dom";
import { Puzzle, BookOpen, FileText, Clock, AlertTriangle, Info, DollarSign, ChevronDown, CheckCircle2, Users, User, ArrowRight } from "lucide-react";
import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import EnrollmentModal from "../components/EnrollmentModal";
import EnrollmentDisclaimerModal from "../components/EnrollmentDisclaimerModal";
import StatusModal from "../components/StatusModal";
import PaymentModal from "../components/PaymentModal";
import PaymentMethodModal from "../components/PaymentMethodModal";
import PaymentSummaryCard from "../components/PaymentSummaryCard";
import CertificateViewerModal from "../components/CertificateViewerModal";
import CourseCompletionCard from "../components/CourseCompletionCard";
import AssessmentInstructionsModal from "../components/AssessmentInstructionsModal";
import Toast from "../components/Toast";
import BooksIcon from "../components/icons/BooksIcon";
import MedalIcon from "../components/icons/MedalIcon";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { useAdminSettings } from "../context/AdminSettingsContext";
import { courses, getCourseById } from "../data/courses";
import { computeModuleState, computeLessonState, type LessonType } from "../data/learning";
import { useCourseContent } from "../context/CourseContentContext";
import { getOutcomeById } from "../data/outcomes";
import { learningItemToneClasses, learningItemIcon } from "../lib/learningItemStyles";
import { deliveryFormatLabel, deliveryFormatIcon } from "../lib/deliveryFormat";
import { lessonTypeLabel, lessonTypeIcon, lessonTypeTone } from "../lib/lessonType";
import {
  formatOf,
  submissionFormatLabel,
  submissionFormatIcon,
  evaluationMethodLabel,
  deriveEvaluation,
} from "../lib/submissionFormat";
import {
  getCompetencyLevel,
  competencyLevelStyles,
  getCompetencyLevelForOutcomeIds,
  getCourseBadgeIds,
} from "../lib/gamification";

const tabs = [
  "How You'll Learn",
  "Learning Objectives",
  "Reason to Enroll",
  "Ideal Participants",
  "Curriculum",
  "Outcomes",
  "Skills & Tools",
  "FAQs",
] as const;

type Tab = (typeof tabs)[number];
type ModalState =
  | "none"
  | "paid-enroll-form"
  | "free-disclaimer"
  | "free-submitted"
  | "enroll-payment-method"
  | "enrolled-success"
  | "redirecting"
  | "assessment-instructions"
  | "assessment-complete"
  | "payment"
  | "certificate-viewer";

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const course = id ? getCourseById(id) : undefined;
  const [activeTab, setActiveTab] = useState<Tab>("Learning Objectives");
  const [openFaq, setOpenFaq] = useState(0);
  const [modal, setModal] = useState<ModalState>(
    (location.state as { justFinishedAssessment?: boolean } | null)?.justFinishedAssessment
      ? "assessment-complete"
      : "none"
  );
  const [showPaymentSummary, setShowPaymentSummary] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const { statuses, submitEnrollment, markEnrolled, markInProgress, markCertified } = useEnrollment();
  const { getPlan, getAssessmentQuestions } = useCourseContent();
  const { settings } = useAdminSettings();
  const {
    completedLessonIds,
    courseProgressPercent,
    isFinalAssessmentUnlocked,
    outcomeAchievement,
    submissions,
    assessmentResults,
  } = useLearningProgress();

  useEffect(() => {
    if ((location.state as { justFinishedAssessment?: boolean } | null)?.justFinishedAssessment) {
      navigate(location.pathname, { replace: true, state: null });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!course) {
    return <Navigate to="/courses" replace />;
  }

  const status = statuses[course.id];
  const isUnderReview = status === "under_review";
  const isApproved = status === "approved";
  const isCompactView =
    status === "enrolled" ||
    status === "in_progress" ||
    status === "completed" ||
    status === "certified";
  const hasCertificateFee = Boolean(course.certificateFee);
  const plan = getPlan(course.id);
  const completedSet = completedLessonIds[course.id] ?? new Set<string>();
  const DeliveryFormatIcon = deliveryFormatIcon[course.deliveryFormat];

  // Lesson-type breakdown (e.g. "8 videos · 4 readings · 2 live sessions").
  const lessonTypeCounts = (plan?.modules ?? [])
    .flatMap((m) => m.lessons)
    .reduce<Record<string, number>>((acc, l) => {
      acc[l.type] = (acc[l.type] ?? 0) + 1;
      return acc;
    }, {});
  const courseOutcomeIds = plan
    ? Array.from(
        new Set([
          ...plan.modules.flatMap((m) => m.lessons.flatMap((l) => l.outcomeIds)),
          ...plan.assignments.flatMap((a) => a.outcomeIds),
          ...getAssessmentQuestions(course.id).flatMap((q) => q.outcomeIds ?? []),
        ])
      )
    : [];

  return (
    <Shell>
      <PageHeader
        title={course.title}
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Courses", to: "/courses" }]}
      />

      {showPaymentSummary ? (
        <PaymentSummaryCard
          course={course}
          onCancel={() => setShowPaymentSummary(false)}
          onProceed={() => setModal("enroll-payment-method")}
        />
      ) : isCompactView ? (
        <CourseCompletionCard
          course={course}
          status={status!}
          progressPercent={plan ? courseProgressPercent(course.id) : 0}
          totalLessons={plan ? plan.modules.reduce((sum, m) => sum + m.lessons.length, 0) : 0}
          completedLessons={completedSet.size}
          isFinalAssessmentUnlocked={plan ? isFinalAssessmentUnlocked(course.id) : true}
          competencyLevel={getCompetencyLevelForOutcomeIds(courseOutcomeIds, outcomeAchievement())}
          badgeIds={getCourseBadgeIds(course.id, {
            status,
            submissions,
            assessmentResults,
            outcomeAchievement: outcomeAchievement(),
          })}
          onStartNow={() => setModal("redirecting")}
          onContinueLearning={() => navigate(`/courses/${course.id}/learn`)}
          onTakeAssessment={() => setModal("assessment-instructions")}
          onDownloadCertificate={() => {
            if (status === "certified") {
              const isFirstCertificationEver =
                courses.filter((c) => statuses[c.id] === "certified").length === 1;
              setToast(
                isFirstCertificationEver
                  ? "🎉 Certificate Downloaded Successfully!\n🏅 Badge earned: Certified"
                  : "🎉 Certificate Downloaded Successfully!"
              );
            } else {
              setModal("payment");
            }
          }}
          onViewCertificate={() => setModal("certificate-viewer")}
        />
      ) : (
        <div className="rounded-2xl bg-white p-6">
          <div className="flex flex-col gap-6 lg:flex-row">
            <img
              src={course.image}
              alt={course.title}
              className="h-64 w-full rounded-xl object-cover lg:w-80"
            />

            <div className="flex-1">
              <h2 className="text-xl font-semibold text-slate-900">{course.title}</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {course.description.map((line) => (
                  <li key={line} className="flex gap-2 text-sm leading-relaxed text-slate-500">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                    {line}
                  </li>
                ))}
              </ul>

              {isUnderReview && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
                  <Info size={16} className="shrink-0" />
                  Your Enrollment Is Under Review.
                </div>
              )}

              {isApproved && !course.isFree && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                  <CheckCircle2 size={16} className="shrink-0" />
                  Registration approved
                </div>
              )}

              {!status && (
                <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                  <AlertTriangle size={16} className="shrink-0 text-slate-400" />
                  Enrollment in this course is subject to approval and payment of applicable fees.
                </div>
              )}

              {hasCertificateFee && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-rose-500">
                  <DollarSign size={14} />
                  Get an official certificate after completing the course for a fee of{" "}
                  <span className="font-semibold">
                    ${course.certificateFee!.toLocaleString("en-US")}
                  </span>
                </p>
              )}
            </div>

            <div className="flex w-full flex-col gap-5 lg:w-56">
              <InfoRow icon={<Puzzle size={16} />} label="Content provider" value={course.contentProvider} />
              <InfoRow icon={<BookOpen size={16} />} label="Category" value={course.category} />
              <InfoRow icon={<Puzzle size={16} />} label="Credits" value={String(course.credits)} />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-1 flex-wrap gap-3">
              <Chip icon={<DeliveryFormatIcon size={15} />} label="Delivery" value={deliveryFormatLabel[course.deliveryFormat]} />
              <Chip icon={<FileText size={15} />} label="Certificate Earned" value={course.certificateEarned} />
              <Chip icon={<Clock size={15} />} label="Duration" value={course.duration} />
              <Chip icon={<AlertTriangle size={15} />} label="Assessment" value={course.assessmentAvailable} />
            </div>
            <div className="flex items-center gap-4">
              {!course.isFree && (
                <span className="text-lg font-semibold text-slate-900">
                  Course fee: {course.price}
                </span>
              )}
              {!status && (
                <button
                  onClick={() => setModal(course.isFree ? "free-disclaimer" : "paid-enroll-form")}
                  className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                >
                  {course.isFree ? "Enroll For Free" : "Enroll Now"}
                </button>
              )}
              {isApproved && course.isFree && (
                <button
                  onClick={() => setModal("redirecting")}
                  className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                >
                  Start Now
                </button>
              )}
              {isApproved && !course.isFree && (
                <button
                  onClick={() => setShowPaymentSummary(true)}
                  className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
                >
                  Pay Now to Start
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {modal === "paid-enroll-form" && (
        <EnrollmentModal
          course={course}
          onClose={() => setModal("none")}
          onSubmitted={() => submitEnrollment(course.id)}
        />
      )}

      {modal === "free-disclaimer" && (
        <EnrollmentDisclaimerModal
          certificateFee={course.certificateFee ?? 0}
          onClose={() => setModal("none")}
          onContinue={() => setModal("free-submitted")}
        />
      )}

      {modal === "free-submitted" && (
        <StatusModal
          icon={
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 size={34} className="text-emerald-500" />
            </span>
          }
          title="Application Submitted"
          subtitle="Application has been submitted, and has been sent for review"
          redirectLabel="You will be redirected to the course page in"
          onComplete={() => {
            submitEnrollment(course.id);
            setModal("none");
            navigate(`/courses/${course.id}`);
          }}
        />
      )}

      {modal === "redirecting" && (
        <StatusModal
          icon={<BooksIcon />}
          title="Redirecting"
          subtitle="Taking you to your learning journey"
          redirectLabel="You will be redirected to the Learning Management System in"
          seconds={2}
          onComplete={() => {
            markInProgress(course.id);
            setModal("none");
            navigate(`/courses/${course.id}/learn`);
          }}
        />
      )}

      {modal === "assessment-instructions" && (
        <AssessmentInstructionsModal
          questionCount={getAssessmentQuestions(course.id).length}
          onClose={() => setModal("none")}
          onBegin={() => navigate(`/courses/${course.id}/assessment`)}
        />
      )}

      {modal === "assessment-complete" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-2xl bg-white px-8 py-10 text-center shadow-xl">
            <MedalIcon />
            <p className="text-lg font-medium text-slate-900">
              Thanks for taking the time to complete this assessment — well done!
            </p>
            <div className="mt-4 flex gap-3">
              <button
                onClick={() => setModal("none")}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={() => setModal("certificate-viewer")}
                className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                View Certificate
              </button>
            </div>
          </div>
        </div>
      )}

      {modal === "payment" && (
        <PaymentModal
          fee={course.certificateFee ?? 0}
          onClose={() => setModal("none")}
          onPaid={() => {
            const isFirstCertificationEver =
              courses.filter((c) => statuses[c.id] === "certified").length === 0;
            markCertified(course.id);
            setModal("none");
            setToast(
              isFirstCertificationEver
                ? "🎉 Payment Sucessfull\n🏅 Badge earned: Certified"
                : "🎉 Payment Sucessfull"
            );
          }}
        />
      )}

      {modal === "certificate-viewer" && (
        <CertificateViewerModal
          studentName="Aaron Smith"
          onClose={() => {
            setModal("none");
            navigate("/certificates");
          }}
        />
      )}

      {modal === "enroll-payment-method" && (
        <PaymentMethodModal
          onClose={() => setModal("none")}
          onPaid={() => setModal("enrolled-success")}
        />
      )}

      {modal === "enrolled-success" && (
        <StatusModal
          icon={
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 size={34} className="text-emerald-500" />
            </span>
          }
          title="🎉 You're Enrolled!"
          subtitle={`You've successfully enrolled for the ${course.title}. Get started with your course, have fun learning.`}
          redirectLabel="You will be redirected to the course page in"
          onComplete={() => {
            markEnrolled(course.id);
            setModal("none");
            setShowPaymentSummary(false);
            navigate(`/courses/${course.id}`);
          }}
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}

      {!showPaymentSummary && (
      <div className="flex flex-1 flex-col rounded-2xl bg-white p-6">
        <div className="flex flex-wrap gap-6 border-b border-slate-100">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-sm ${
                activeTab === tab
                  ? "border-b-2 border-slate-900 font-semibold text-slate-900"
                  : "text-slate-400"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="max-h-[520px] overflow-y-auto pt-6 pr-1">
          {activeTab === "How You'll Learn" && (
            <div className="flex flex-col gap-6">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">How learning is delivered</h4>
                <div className="mt-3 flex flex-wrap gap-2">
                  {Object.keys(lessonTypeCounts).length === 0 ? (
                    <p className="text-sm text-slate-400">Lessons will be published soon.</p>
                  ) : (
                    (Object.entries(lessonTypeCounts) as [LessonType, number][]).map(([type, count]) => {
                      const TypeIcon = lessonTypeIcon[type];
                      return (
                        <span
                          key={type}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${lessonTypeTone[type]}`}
                        >
                          <TypeIcon size={13} />
                          {count} {lessonTypeLabel[type].toLowerCase()}
                          {count === 1 ? "" : "s"}
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">Assessments &amp; how they're evaluated</h4>
                <div className="mt-3 flex flex-col gap-2">
                  {(plan?.assignments ?? []).map((assignment) => {
                    const fmt = formatOf(assignment);
                    const FmtIcon = submissionFormatIcon[fmt];
                    const evalMethod = deriveEvaluation(fmt, settings.aiGradingEnabled, assignment.evaluationMethod)
                      .evaluationMethod;
                    return (
                      <div
                        key={assignment.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-4 py-3"
                      >
                        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          <FmtIcon size={14} />
                          {assignment.title}
                        </span>
                        <span className="flex items-center gap-2 text-[11px] font-medium">
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">
                            {submissionFormatLabel[fmt]}
                          </span>
                          <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-600">
                            {evaluationMethodLabel[evalMethod]}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                  <div className="flex items-center justify-between rounded-xl border border-slate-100 px-4 py-3">
                    <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <FileText size={14} />
                      Final Assessment
                    </span>
                    <span className="flex items-center gap-2 text-[11px] font-medium">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-600">Multiple Choice Quiz</span>
                      <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-sky-600">Automatically graded</span>
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900">Your learning journey</h4>
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-medium text-slate-600">
                  {["Complete modules", "Submit assessments", "Pass final assessment", "Earn certificate"].map(
                    (step, i, arr) => (
                      <span key={step} className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5">
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#12294f] text-[10px] text-white">
                            {i + 1}
                          </span>
                          {step}
                        </span>
                        {i < arr.length - 1 && <ArrowRight size={13} className="text-slate-300" />}
                      </span>
                    )
                  )}
                </div>
              </div>
            </div>
          )}
          {activeTab === "Learning Objectives" && (
            <ObjectiveList
              heading={`What will you learn in ${course.title} ?`}
              items={course.learningObjectives}
              numbered
            />
          )}
          {activeTab === "Reason to Enroll" && (
            <ObjectiveList
              heading={`Why should you take ${course.title} course?`}
              items={course.reasonsToEnroll}
            />
          )}
          {activeTab === "Ideal Participants" && (
            <ObjectiveList
              heading={`Who should take ${course.title} course?`}
              items={course.idealParticipants}
            />
          )}
          {activeTab === "Curriculum" && (
            <div className="flex flex-col gap-6">
              {plan?.modules.map((module) => {
                const moduleState = computeModuleState(plan, module.id, completedSet);
                return (
                  <div key={module.id}>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-slate-900">{module.title}</h4>
                      <span className="flex items-center gap-1.5 text-xs text-slate-400">
                        <Clock size={13} />
                        {module.duration}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-col gap-2">
                      {module.lessons.map((lesson) => {
                        const lessonState = computeLessonState(plan, module.id, lesson.id, completedSet);
                        const LessonIcon = learningItemIcon[lessonState];
                        return (
                          <div
                            key={lesson.id}
                            className={`flex items-center justify-between rounded-xl border px-4 py-3 ${learningItemToneClasses[lessonState]}`}
                          >
                            <span className="flex items-center gap-2 text-sm font-medium">
                              <LessonIcon size={14} />
                              {lesson.title}
                            </span>
                            <span className="flex items-center gap-2">
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${lessonTypeTone[lesson.type]}`}
                              >
                                <LessonTypeBadgeIcon type={lesson.type} />
                                {lessonTypeLabel[lesson.type]}
                              </span>
                              <span className="text-xs text-slate-400">{lesson.duration}</span>
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    {moduleState === "locked" && (
                      <p className="mt-2 text-xs text-slate-400">
                        Unlocks after completing the previous module.
                      </p>
                    )}
                  </div>
                );
              })}

              {plan && plan.assignments.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-slate-900">Assignments</h4>
                  <div className="mt-2 flex flex-col gap-2">
                    {plan.assignments.map((assignment) => {
                      const fmt = formatOf(assignment);
                      const FmtIcon = submissionFormatIcon[fmt];
                      const evalMethod = deriveEvaluation(fmt, settings.aiGradingEnabled, assignment.evaluationMethod)
                        .evaluationMethod;
                      return (
                        <div
                          key={assignment.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-4 py-3"
                        >
                          <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                            {assignment.type === "group" ? <Users size={14} /> : <User size={14} />}
                            {assignment.title}
                          </span>
                          <span className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                              <FmtIcon size={12} />
                              {submissionFormatLabel[fmt]}
                            </span>
                            <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-600">
                              {evaluationMethodLabel[evalMethod]}
                            </span>
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
          {activeTab === "Outcomes" && (
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Competencies this course builds
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Complete lessons, assignments, and the final assessment to build these competencies.
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {courseOutcomeIds.map((outcomeId) => {
                  const outcome = getOutcomeById(outcomeId);
                  if (!outcome) return null;
                  const level = getCompetencyLevel(outcomeAchievement()[outcome.id]);
                  return (
                    <div key={outcome.id} className="rounded-xl border border-slate-100 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">{outcome.label}</p>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${competencyLevelStyles[level]}`}
                        >
                          {level}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500">{outcome.description}</p>
                    </div>
                  );
                })}
              </div>
              <Link
                to="/progress"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-sky-600 hover:underline"
              >
                Track your achievement in My Progress
                <ArrowRight size={14} />
              </Link>
            </div>
          )}
          {activeTab === "Skills & Tools" && (
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Tools you will learn in {course.title} course
              </h3>
              <p className="mt-3 text-sm font-medium text-slate-700">Skills</p>
              <ul className="mt-2 flex flex-col gap-2">
                {course.skills.map((skill) => (
                  <li key={skill} className="text-sm leading-relaxed text-slate-500">
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {activeTab === "FAQs" && (
            <div className="flex flex-col divide-y divide-slate-100">
              {course.faqs.map((faq, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={faq.question} className="py-4">
                    <button
                      onClick={() => setOpenFaq(open ? -1 : idx)}
                      className="flex w-full items-center justify-between text-left"
                    >
                      <span className="text-sm font-semibold text-slate-800">{faq.question}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-slate-400 transition-transform ${
                          open ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {open && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-500">{faq.answer}</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      )}
    </Shell>
  );
}

function LessonTypeBadgeIcon({ type }: { type: LessonType }) {
  const Icon = lessonTypeIcon[type];
  return <Icon size={11} />;
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <div className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
        <span className="text-slate-400">{icon}</span>
        {value}
      </div>
    </div>
  );
}

function Chip({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 text-sm text-slate-600">
      <span className="text-slate-400">{icon}</span>
      {label} <span className="font-semibold text-slate-800">{value}</span>
    </div>
  );
}

function ObjectiveList({
  heading,
  items,
  numbered,
}: {
  heading: string;
  items: string[];
  numbered?: boolean;
}) {
  return (
    <div>
      <h3 className="text-base font-semibold text-slate-900">{heading}</h3>
      <ul className="mt-4 flex flex-col gap-3">
        {items.map((item, idx) => (
          <li key={item} className="flex gap-2 text-sm leading-relaxed text-slate-600">
            {numbered ? (
              <span className="shrink-0">{idx + 1}.</span>
            ) : (
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
            )}
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
