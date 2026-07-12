import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { RoleProvider, useRole } from "./context/RoleContext";
import { AdminSettingsProvider } from "./context/AdminSettingsContext";
import { CourseContentProvider } from "./context/CourseContentContext";
import { EnrollmentProvider } from "./context/EnrollmentContext";
import { LearningProgressProvider } from "./context/LearningProgressContext";
import { TrainerProvider } from "./context/TrainerContext";
import { AdminProvider } from "./context/AdminContext";
import DashboardPage from "./pages/DashboardPage";
import CoursesPage from "./pages/CoursesPage";
import CourseDetailPage from "./pages/CourseDetailPage";
import CourseLearnPage from "./pages/CourseLearnPage";
import AssessmentPage from "./pages/AssessmentPage";
import CertificatesPage from "./pages/CertificatesPage";
import AssessmentsPage from "./pages/AssessmentsPage";
import StandaloneAssessmentPage from "./pages/StandaloneAssessmentPage";
import ServiceSupportPage from "./pages/ServiceSupportPage";
import ProgramDetailPage from "./pages/ProgramDetailPage";
import ProgressPage from "./pages/ProgressPage";
import SubmissionShowcasePage from "./pages/SubmissionShowcasePage";
import TrainerDashboardPage from "./pages/trainer/TrainerDashboardPage";
import TrainerCoursesPage from "./pages/trainer/TrainerCoursesPage";
import TrainerCoursePage from "./pages/trainer/TrainerCoursePage";
import AssignmentAuthorPage from "./pages/trainer/AssignmentAuthorPage";
import AssessmentAuthorPage from "./pages/trainer/AssessmentAuthorPage";
import AssignmentAnalyticsPage from "./pages/trainer/AssignmentAnalyticsPage";
import TrainerGradingCoursesPage from "./pages/trainer/TrainerGradingCoursesPage";
import CourseGradingQueuePage from "./pages/trainer/CourseGradingQueuePage";
import TrainerRosterPage from "./pages/trainer/TrainerRosterPage";
import TrainerLearnerDetailPage from "./pages/trainer/TrainerLearnerDetailPage";
import TrainerLearnerViewPage from "./pages/trainer/TrainerLearnerViewPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminCoursesPage from "./pages/admin/AdminCoursesPage";
import AdminCourseDetailPage from "./pages/admin/AdminCourseDetailPage";
import AdminProgramsPage from "./pages/admin/AdminProgramsPage";
import AdminProgramDetailPage from "./pages/admin/AdminProgramDetailPage";
import AdminOutcomesPage from "./pages/admin/AdminOutcomesPage";
import AdminUsersPage from "./pages/admin/AdminUsersPage";
import AdminUserDetailPage from "./pages/admin/AdminUserDetailPage";
import AdminGradingPolicyPage from "./pages/admin/AdminGradingPolicyPage";
import AdminRubricLibraryPage from "./pages/admin/AdminRubricLibraryPage";
import AdminIntegrityCasesPage from "./pages/admin/AdminIntegrityCasesPage";
import AdminAnalyticsPage from "./pages/admin/AdminAnalyticsPage";

/** Keeps the active role in sync with the URL so nav, identity, and deep-links never mismatch. */
function RoleRouteSync() {
  const location = useLocation();
  const { role, setRole } = useRole();
  useEffect(() => {
    const nextRole = location.pathname.startsWith("/admin")
      ? "admin"
      : location.pathname.startsWith("/trainer")
        ? "trainer"
        : "learner";
    if (role !== nextRole) setRole(nextRole);
  }, [location.pathname, role, setRole]);
  return null;
}

function App() {
  return (
    <RoleProvider>
      <AdminSettingsProvider>
      <CourseContentProvider>
        <EnrollmentProvider>
          <LearningProgressProvider>
            <TrainerProvider>
            <AdminProvider>
            <RoleRouteSync />
            <Routes>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:id" element={<CourseDetailPage />} />
              <Route path="/courses/:id/learn" element={<CourseLearnPage />} />
              <Route path="/courses/:id/assessment" element={<AssessmentPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/assessments" element={<AssessmentsPage />} />
              <Route path="/assessments/:id" element={<StandaloneAssessmentPage />} />
              <Route path="/support" element={<ServiceSupportPage />} />
              <Route path="/programs/:id" element={<ProgramDetailPage />} />
              <Route path="/progress" element={<ProgressPage />} />
              <Route path="/showcase" element={<SubmissionShowcasePage />} />

              <Route path="/trainer" element={<TrainerDashboardPage />} />
              <Route path="/trainer/courses" element={<TrainerCoursesPage />} />
              <Route path="/trainer/courses/:courseId" element={<TrainerCoursePage />} />
              <Route path="/trainer/courses/:courseId/assignments/new" element={<AssignmentAuthorPage />} />
              <Route path="/trainer/courses/:courseId/assessment" element={<AssessmentAuthorPage />} />
              <Route path="/trainer/courses/:courseId/analytics" element={<AssignmentAnalyticsPage />} />
              <Route path="/trainer/courses/:courseId/students/:learnerId" element={<TrainerLearnerViewPage />} />
              <Route path="/trainer/courses/:courseId/learners/:learnerId" element={<TrainerLearnerDetailPage />} />
              <Route path="/trainer/grading" element={<TrainerGradingCoursesPage />} />
              <Route path="/trainer/grading/:courseId" element={<CourseGradingQueuePage />} />
              <Route path="/trainer/roster" element={<TrainerRosterPage />} />
              <Route path="/trainer/learners/:learnerId" element={<TrainerLearnerDetailPage />} />

              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="/admin/programs" element={<AdminProgramsPage />} />
              <Route path="/admin/programs/:programId" element={<AdminProgramDetailPage />} />
              <Route path="/admin/courses" element={<AdminCoursesPage />} />
              <Route path="/admin/courses/:courseId" element={<AdminCourseDetailPage />} />
              <Route path="/admin/outcomes" element={<AdminOutcomesPage />} />
              <Route path="/admin/users" element={<AdminUsersPage />} />
              <Route path="/admin/users/:userId" element={<AdminUserDetailPage />} />
              <Route path="/admin/grading-policy" element={<AdminGradingPolicyPage />} />
              <Route path="/admin/rubrics" element={<AdminRubricLibraryPage />} />
              <Route path="/admin/integrity" element={<AdminIntegrityCasesPage />} />
              <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            </Routes>
            </AdminProvider>
            </TrainerProvider>
          </LearningProgressProvider>
        </EnrollmentProvider>
      </CourseContentProvider>
      </AdminSettingsProvider>
    </RoleProvider>
  );
}

export default App;
