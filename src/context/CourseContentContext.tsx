import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  learningPlans,
  setLiveLearningPlans,
  type LearningPlan,
  type Assignment,
  type Module,
  type Lesson,
} from "../data/learning";
import {
  courses,
  setLiveAssessmentQuestions,
  setLiveCourses,
  type AssessmentQuestion,
  type CourseDetail,
} from "../data/courses";
import { programs, setLivePrograms, type Program } from "../data/programs";
import { outcomes, setLiveOutcomes, type LearningOutcome } from "../data/outcomes";

export interface Announcement {
  id: string;
  courseId: string;
  title: string;
  body: string;
  createdAt: number;
}

interface CourseContentContextValue {
  plans: Record<string, LearningPlan>;
  getPlan: (courseId: string) => LearningPlan | undefined;
  addAssignment: (courseId: string, assignment: Assignment) => void;
  updateAssignment: (courseId: string, assignment: Assignment) => void;
  updateFinalAssessmentReleaseModule: (courseId: string, moduleId: string) => void;
  addModule: (courseId: string, module: Module) => void;
  updateModule: (courseId: string, module: Module) => void;
  addLesson: (courseId: string, moduleId: string, lesson: Lesson) => void;
  updateLesson: (courseId: string, moduleId: string, lesson: Lesson) => void;

  announcements: Record<string, Announcement[]>;
  addAnnouncement: (courseId: string, title: string, body: string) => void;

  assessmentQuestions: Record<string, AssessmentQuestion[]>;
  getAssessmentQuestions: (courseId: string) => AssessmentQuestion[];
  setAssessmentQuestions: (courseId: string, questions: AssessmentQuestion[]) => void;

  courses: Record<string, CourseDetail>;
  addCourse: (course: CourseDetail) => void;
  updateCourseMeta: (courseId: string, patch: Partial<CourseDetail>) => void;

  programs: Record<string, Program>;
  addProgram: (program: Program) => void;
  updateProgram: (programId: string, patch: Partial<Program>) => void;
  reorderProgramCourses: (programId: string, courseIds: string[]) => void;

  outcomes: Record<string, LearningOutcome>;
  addOutcome: (outcome: LearningOutcome) => void;
  updateOutcome: (outcomeId: string, patch: Partial<LearningOutcome>) => void;
}

const CourseContentContext = createContext<CourseContentContextValue | undefined>(undefined);

function seedPlans(): Record<string, LearningPlan> {
  return Object.fromEntries(learningPlans.map((plan) => [plan.courseId, plan]));
}

function seedAssessmentQuestions(): Record<string, AssessmentQuestion[]> {
  return Object.fromEntries(courses.map((course) => [course.id, course.assessmentQuestions]));
}

function seedCourses(): Record<string, CourseDetail> {
  return Object.fromEntries(courses.map((course) => [course.id, course]));
}

function seedPrograms(): Record<string, Program> {
  return Object.fromEntries(programs.map((program) => [program.id, program]));
}

function seedOutcomes(): Record<string, LearningOutcome> {
  return Object.fromEntries(outcomes.map((outcome) => [outcome.id, outcome]));
}

/**
 * Owns the (now mutable) learning hierarchy: courses, learning plans (modules/lessons/
 * assignments), final-assessment question banks, programs, and outcomes. Both Trainer authoring
 * and Admin authoring write here; every portal reads from here, giving genuine live sync. Kept
 * above the learner contexts so `LearningProgressContext` and course pages read live content.
 * Also mirrors every change into the `data/*.ts` module registries (via the `setLive*`
 * functions) so the many pure functions that can't consume React context (e.g. `gamification.ts`)
 * stay correct without signature churn.
 */
export function CourseContentProvider({ children }: { children: ReactNode }) {
  const [plans, setPlans] = useState<Record<string, LearningPlan>>(seedPlans);
  const [announcements, setAnnouncements] = useState<Record<string, Announcement[]>>({});
  const [assessmentQuestions, setAssessmentQuestionsState] =
    useState<Record<string, AssessmentQuestion[]>>(seedAssessmentQuestions);
  const [coursesState, setCoursesState] = useState<Record<string, CourseDetail>>(seedCourses);
  const [programsState, setProgramsState] = useState<Record<string, Program>>(seedPrograms);
  const [outcomesState, setOutcomesState] = useState<Record<string, LearningOutcome>>(seedOutcomes);

  useEffect(() => {
    setLiveLearningPlans(plans);
  }, [plans]);

  useEffect(() => {
    Object.entries(assessmentQuestions).forEach(([courseId, questions]) =>
      setLiveAssessmentQuestions(courseId, questions)
    );
  }, [assessmentQuestions]);

  useEffect(() => {
    setLiveCourses(coursesState);
  }, [coursesState]);

  useEffect(() => {
    setLivePrograms(programsState);
  }, [programsState]);

  useEffect(() => {
    setLiveOutcomes(outcomesState);
  }, [outcomesState]);

  function getPlan(courseId: string) {
    return plans[courseId];
  }

  function addAssignment(courseId: string, assignment: Assignment) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return { ...prev, [courseId]: { ...plan, assignments: [...plan.assignments, assignment] } };
    });
  }

  function updateAssignment(courseId: string, assignment: Assignment) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return {
        ...prev,
        [courseId]: {
          ...plan,
          assignments: plan.assignments.map((a) => (a.id === assignment.id ? assignment : a)),
        },
      };
    });
  }

  function updateFinalAssessmentReleaseModule(courseId: string, moduleId: string) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return { ...prev, [courseId]: { ...plan, finalAssessmentReleaseAfterModuleId: moduleId } };
    });
  }

  function addModule(courseId: string, module: Module) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return { ...prev, [courseId]: { ...plan, modules: [...plan.modules, module] } };
    });
  }

  function updateModule(courseId: string, module: Module) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return {
        ...prev,
        [courseId]: { ...plan, modules: plan.modules.map((m) => (m.id === module.id ? module : m)) },
      };
    });
  }

  function addLesson(courseId: string, moduleId: string, lesson: Lesson) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return {
        ...prev,
        [courseId]: {
          ...plan,
          modules: plan.modules.map((m) =>
            m.id === moduleId ? { ...m, lessons: [...m.lessons, lesson] } : m
          ),
        },
      };
    });
  }

  function updateLesson(courseId: string, moduleId: string, lesson: Lesson) {
    setPlans((prev) => {
      const plan = prev[courseId];
      if (!plan) return prev;
      return {
        ...prev,
        [courseId]: {
          ...plan,
          modules: plan.modules.map((m) =>
            m.id === moduleId
              ? { ...m, lessons: m.lessons.map((l) => (l.id === lesson.id ? lesson : l)) }
              : m
          ),
        },
      };
    });
  }

  function addAnnouncement(courseId: string, title: string, body: string) {
    const announcement: Announcement = {
      id: `ann-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      courseId,
      title,
      body,
      createdAt: Date.now(),
    };
    setAnnouncements((prev) => ({
      ...prev,
      [courseId]: [announcement, ...(prev[courseId] ?? [])],
    }));
  }

  function getAssessmentQuestions(courseId: string) {
    return assessmentQuestions[courseId] ?? [];
  }

  function setAssessmentQuestions(courseId: string, questions: AssessmentQuestion[]) {
    setAssessmentQuestionsState((prev) => ({ ...prev, [courseId]: questions }));
  }

  function addCourse(course: CourseDetail) {
    setCoursesState((prev) => ({ ...prev, [course.id]: course }));
    setPlans((prev) => ({
      ...prev,
      [course.id]: {
        courseId: course.id,
        modules: [],
        assignments: [],
        finalAssessmentReleaseAfterModuleId: "",
      },
    }));
    setAssessmentQuestionsState((prev) => ({ ...prev, [course.id]: [] }));
  }

  function updateCourseMeta(courseId: string, patch: Partial<CourseDetail>) {
    setCoursesState((prev) => {
      const course = prev[courseId];
      if (!course) return prev;
      return { ...prev, [courseId]: { ...course, ...patch } };
    });
  }

  function addProgram(program: Program) {
    setProgramsState((prev) => ({ ...prev, [program.id]: program }));
  }

  function updateProgram(programId: string, patch: Partial<Program>) {
    setProgramsState((prev) => {
      const program = prev[programId];
      if (!program) return prev;
      return { ...prev, [programId]: { ...program, ...patch } };
    });
  }

  function reorderProgramCourses(programId: string, courseIds: string[]) {
    setProgramsState((prev) => {
      const program = prev[programId];
      if (!program) return prev;
      return { ...prev, [programId]: { ...program, courseIds } };
    });
  }

  function addOutcome(outcome: LearningOutcome) {
    setOutcomesState((prev) => ({ ...prev, [outcome.id]: outcome }));
  }

  function updateOutcome(outcomeId: string, patch: Partial<LearningOutcome>) {
    setOutcomesState((prev) => {
      const outcome = prev[outcomeId];
      if (!outcome) return prev;
      return { ...prev, [outcomeId]: { ...outcome, ...patch } };
    });
  }

  return (
    <CourseContentContext.Provider
      value={{
        plans,
        getPlan,
        addAssignment,
        updateAssignment,
        updateFinalAssessmentReleaseModule,
        addModule,
        updateModule,
        addLesson,
        updateLesson,
        announcements,
        addAnnouncement,
        assessmentQuestions,
        getAssessmentQuestions,
        setAssessmentQuestions,
        courses: coursesState,
        addCourse,
        updateCourseMeta,
        programs: programsState,
        addProgram,
        updateProgram,
        reorderProgramCourses,
        outcomes: outcomesState,
        addOutcome,
        updateOutcome,
      }}
    >
      {children}
    </CourseContentContext.Provider>
  );
}

export function useCourseContent() {
  const ctx = useContext(CourseContentContext);
  if (!ctx) throw new Error("useCourseContent must be used within CourseContentProvider");
  return ctx;
}
