import { useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import AssessmentRunner from "../components/AssessmentRunner";
import CertificateViewerModal from "../components/CertificateViewerModal";
import MedalIcon from "../components/icons/MedalIcon";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { getStandaloneAssessmentById } from "../data/assessments";

export default function StandaloneAssessmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const assessment = id ? getStandaloneAssessmentById(id) : undefined;
  const { certifyStandaloneAssessment } = useEnrollment();
  const { recordAssessmentResult } = useLearningProgress();
  const [submitted, setSubmitted] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  if (!assessment) {
    return <Navigate to="/assessments" replace />;
  }

  if (submitted) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
        <div className="flex w-full max-w-lg flex-col items-center gap-3 rounded-2xl bg-white px-8 py-10 text-center shadow-xl">
          <MedalIcon variant="green" />
          <p className="text-lg font-medium text-slate-900">
            Thanks for taking the time to complete this assessment — well done!
          </p>
          <div className="mt-4 flex gap-3">
            <button
              onClick={() => navigate("/")}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Go to Home
            </button>
            <button
              onClick={() => setShowCertificate(true)}
              className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
            >
              View Certificate
            </button>
          </div>
        </div>

        {showCertificate && (
          <CertificateViewerModal
            studentName="Aaron Smith"
            onClose={() => {
              setShowCertificate(false);
              navigate("/certificates");
            }}
          />
        )}
      </div>
    );
  }

  return (
    <AssessmentRunner
      title={assessment.title}
      questions={assessment.questions}
      onEndTest={() => navigate("/assessments")}
      onSubmit={(answers) => {
        recordAssessmentResult(`standalone:${assessment.id}`, assessment.questions, answers);
        certifyStandaloneAssessment(assessment.id);
        setSubmitted(true);
      }}
    />
  );
}
