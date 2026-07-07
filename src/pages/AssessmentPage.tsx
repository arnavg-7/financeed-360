import { useParams, useNavigate, Navigate } from "react-router-dom";
import AssessmentRunner from "../components/AssessmentRunner";
import { useEnrollment } from "../context/EnrollmentContext";
import { useLearningProgress } from "../context/LearningProgressContext";
import { useCourseContent } from "../context/CourseContentContext";
import { getCourseById } from "../data/courses";

export default function AssessmentPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const course = id ? getCourseById(id) : undefined;
  const { markCompleted } = useEnrollment();
  const { recordAssessmentResult } = useLearningProgress();
  const { getAssessmentQuestions } = useCourseContent();

  if (!course) {
    return <Navigate to="/courses" replace />;
  }

  const questions = getAssessmentQuestions(course.id);

  return (
    <AssessmentRunner
      title={course.title}
      questions={questions}
      onEndTest={() => navigate(`/courses/${course.id}`)}
      onSubmit={(answers) => {
        recordAssessmentResult(course.id, questions, answers);
        markCompleted(course.id, Boolean(course.certificateFee));
        navigate(`/courses/${course.id}`, { state: { justFinishedAssessment: true } });
      }}
    />
  );
}
