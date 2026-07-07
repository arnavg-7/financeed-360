import type { EnrollmentStatus } from "../context/EnrollmentContext";

export const enrollmentStatusLabel: Record<EnrollmentStatus, string> = {
  under_review: "Under Review",
  approved: "Approved",
  enrolled: "Enrolled",
  in_progress: "In Progress",
  completed: "Completed",
  certified: "Certified",
};
