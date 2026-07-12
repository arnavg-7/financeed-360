import AssignmentCard from "../components/AssignmentCard";
import { makeRubricCriterion, type Assignment, type SubmissionFormat } from "../data/learning";
import type { AssessmentQuestion } from "../data/courses";
import type { AssignmentSubmission } from "../context/LearningProgressContext";
import { submissionFormatLabel } from "../lib/submissionFormat";

/**
 * Unlisted reference gallery (route: /showcase) that renders the REAL AssignmentCard for every
 * submission format and key lifecycle state, so the variety of assessment cards can be reviewed
 * at a glance without hunting through gated course content. Not linked in any nav.
 */

const RUBRIC = [
  makeRubricCriterion("analysis", "Analysis & Reasoning", "Depth and correctness of the analysis.", 40),
  makeRubricCriterion("communication", "Communication", "Clarity, structure, and presentation of the work.", 30),
];

const MCQ_QUESTIONS: AssessmentQuestion[] = [
  {
    question: "Which metric discounts future cash flows to today's value?",
    options: ["Payback period", "Net Present Value (NPV)", "Gross margin", "Book value"],
    correctIndex: 1,
  },
  {
    question: "A positive NPV means a project is expected to…",
    options: ["Destroy value", "Break even exactly", "Create value above the hurdle rate", "Be tax exempt"],
    correctIndex: 2,
  },
];

const DESCRIPTIONS: Partial<Record<SubmissionFormat, string>> = {
  written: "Explain how you'd structure a first-time investor's portfolio and justify your allocation.",
  mcq: "Answer the multiple-choice questions on capital-budgeting fundamentals.",
  file_upload: "Upload your capital investment appraisal as a PDF or document.",
  image: "Upload a clear scan or photo of your completed worksheet.",
  video: "Record and upload a 3-minute pitch for your chosen sector.",
  audio: "Record a short spoken reflection on the client scenario.",
  coding: "Implement a function that returns a portfolio's annualised return.",
  case_study: "Write up your analysis of the family financial roadmap case, attaching supporting files if useful.",
  presentation: "Upload your company valuation deck.",
  external_link: "Paste a link to your published write-up (repo, doc, or portfolio).",
};

function mk(format: SubmissionFormat, overrides: Partial<Assignment> = {}): Assignment {
  const isMcq = format === "mcq";
  return {
    id: `showcase-${format}`,
    title: submissionFormatLabel[format],
    description: DESCRIPTIONS[format] ?? "Complete the assessment using the submission tool below.",
    type: "individual",
    releaseAfterModuleId: null,
    outcomeIds: [],
    rubric: isMcq ? [] : RUBRIC,
    submissionFormat: format,
    ...(isMcq ? { questions: MCQ_QUESTIONS } : {}),
    ...(format === "file_upload" ? { allowedFileKinds: ["PDF", "DOCX", "ZIP"] } : {}),
    ...(format === "image" ? { allowedFileKinds: ["PNG", "JPG", "HEIC"] } : {}),
    ...(format === "video" ? { allowedFileKinds: ["MP4", "MOV"] } : {}),
    ...(format === "audio" ? { allowedFileKinds: ["MP3", "M4A"] } : {}),
    ...(format === "presentation" ? { allowedFileKinds: ["PPTX", "PDF", "KEY"] } : {}),
    ...overrides,
  };
}

const FORMAT_ORDER: SubmissionFormat[] = [
  "mcq",
  "file_upload",
  "image",
  "video",
  "audio",
  "written",
  "case_study",
  "coding",
  "presentation",
  "external_link",
];

const noop = () => {};

function Card({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col">
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{caption}</p>
      <div className="flex-1 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">{children}</div>
    </div>
  );
}

export default function SubmissionShowcasePage() {
  // Representative lifecycle states, shown on a written/file assignment.
  const written = mk("written");
  const fileAssignment = mk("file_upload");
  const mcq = mk("mcq");

  const submittedState: AssignmentSubmission = {
    assignmentId: written.id,
    courseId: "showcase",
    status: "submitted",
    submittedAt: new Date().toISOString(),
    submissionText: "My submission text…",
  };
  const aiSuggestedState: AssignmentSubmission = {
    assignmentId: written.id,
    courseId: "showcase",
    status: "ai_suggested",
    submittedAt: new Date().toISOString(),
    aiSuggestedScores: [
      { criterionId: "analysis", levelIndex: 0, points: 40, feedback: "" },
      { criterionId: "communication", levelIndex: 1, points: 23, feedback: "" },
    ],
  };
  const gradedState: AssignmentSubmission = {
    assignmentId: written.id,
    courseId: "showcase",
    status: "graded",
    submittedAt: new Date().toISOString(),
    scores: [
      { criterionId: "analysis", levelIndex: 0, points: 40, feedback: "Thorough, well-reasoned analysis." },
      { criterionId: "communication", levelIndex: 1, points: 23, feedback: "Clear, with minor structure gaps." },
    ],
    totalScore: 63,
    maxScore: 70,
    trainerFeedback: "Strong work — tighten the executive summary next time.",
  };
  const mcqGradedState: AssignmentSubmission = {
    assignmentId: mcq.id,
    courseId: "showcase",
    status: "graded",
    submittedAt: new Date().toISOString(),
    submissionAnswers: [1, 2],
    autoScore: { correct: 2, total: 2 },
  };

  return (
    <div className="min-h-screen bg-[#eef1f5] p-6 lg:p-10">
      <div className="mx-auto max-w-[1400px]">
        <header className="rounded-2xl bg-white px-8 py-6 shadow-sm">
          <h1 className="text-2xl font-semibold text-slate-900">Submission &amp; Assessment Cards</h1>
          <p className="mt-1 text-sm text-slate-500">
            Every submission format a learner can be assigned, plus the grading lifecycle states — rendered
            from the live <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">AssignmentCard</code> component.
          </p>
        </header>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Submission formats</h2>
          <p className="mt-1 text-sm text-slate-500">
            The submission surface adapts to the format — MCQ shows answerable questions, file/media formats show
            an uploader with accepted kinds, coding shows a code editor, and links take a URL.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-2">
            {FORMAT_ORDER.map((format) => (
              <Card key={format} caption={submissionFormatLabel[format]}>
                <AssignmentCard assignment={mk(format)} onSubmit={noop} />
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-slate-900">Grading lifecycle states</h2>
          <p className="mt-1 text-sm text-slate-500">
            The same card reflects where a submission is: awaiting grading, AI-drafted, instructor-graded with
            rubric feedback, or auto-graded for MCQ.
          </p>
          <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-2">
            <Card caption="Submitted · awaiting grading">
              <AssignmentCard assignment={written} submission={submittedState} onSubmit={noop} />
            </Card>
            <Card caption="AI draft · awaiting confirmation">
              <AssignmentCard assignment={fileAssignment} submission={aiSuggestedState} onSubmit={noop} />
            </Card>
            <Card caption="Graded · rubric feedback">
              <AssignmentCard assignment={written} submission={gradedState} onSubmit={noop} />
            </Card>
            <Card caption="MCQ · auto-graded on submit">
              <AssignmentCard assignment={mcq} submission={mcqGradedState} onSubmit={noop} />
            </Card>
          </div>
        </section>
      </div>
    </div>
  );
}
