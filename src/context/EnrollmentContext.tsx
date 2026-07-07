import { createContext, useContext, useState, type ReactNode } from "react";

export type EnrollmentStatus =
  | "under_review"
  | "approved"
  | "enrolled"
  | "in_progress"
  | "completed"
  | "certified";

const AUTO_APPROVE_DELAY_MS = 8000;

/** Aaron Smith already has these two certifications, matching the "Certificates Earned" stat on the dashboard. */
const DEFAULT_STATUSES: Record<string, EnrollmentStatus> = {
  "personal-finance": "certified",
  "tax-planning": "certified",
};

interface EnrollmentContextValue {
  statuses: Record<string, EnrollmentStatus>;
  submitEnrollment: (courseId: string) => void;
  markEnrolled: (courseId: string) => void;
  markInProgress: (courseId: string) => void;
  markCompleted: (courseId: string, hasCertificateFee: boolean) => void;
  markCertified: (courseId: string) => void;
  standaloneCertifications: Set<string>;
  certifyStandaloneAssessment: (assessmentId: string) => void;
}

const EnrollmentContext = createContext<EnrollmentContextValue | undefined>(undefined);

export function EnrollmentProvider({ children }: { children: ReactNode }) {
  const [statuses, setStatuses] = useState<Record<string, EnrollmentStatus>>(DEFAULT_STATUSES);
  const [standaloneCertifications, setStandaloneCertifications] = useState<Set<string>>(new Set());

  const submitEnrollment = (courseId: string) => {
    setStatuses((prev) => ({ ...prev, [courseId]: "under_review" }));
    setTimeout(() => {
      setStatuses((prev) =>
        prev[courseId] === "under_review" ? { ...prev, [courseId]: "approved" } : prev
      );
    }, AUTO_APPROVE_DELAY_MS);
  };

  const markEnrolled = (courseId: string) => {
    setStatuses((prev) => ({ ...prev, [courseId]: "enrolled" }));
  };

  const markInProgress = (courseId: string) => {
    setStatuses((prev) => ({ ...prev, [courseId]: "in_progress" }));
  };

  const markCompleted = (courseId: string, hasCertificateFee: boolean) => {
    setStatuses((prev) => ({
      ...prev,
      [courseId]: hasCertificateFee ? "completed" : "certified",
    }));
  };

  const markCertified = (courseId: string) => {
    setStatuses((prev) => ({ ...prev, [courseId]: "certified" }));
  };

  const certifyStandaloneAssessment = (assessmentId: string) => {
    setStandaloneCertifications((prev) => new Set(prev).add(assessmentId));
  };

  return (
    <EnrollmentContext.Provider
      value={{
        statuses,
        submitEnrollment,
        markEnrolled,
        markInProgress,
        markCompleted,
        markCertified,
        standaloneCertifications,
        certifyStandaloneAssessment,
      }}
    >
      {children}
    </EnrollmentContext.Provider>
  );
}

export function useEnrollment() {
  const ctx = useContext(EnrollmentContext);
  if (!ctx) throw new Error("useEnrollment must be used within EnrollmentProvider");
  return ctx;
}
