import {
  ListChecks,
  PenLine,
  FileUp,
  Image as ImageIcon,
  Video,
  Mic,
  Code,
  ClipboardList,
  Presentation,
  Link as LinkIcon,
  type LucideIcon,
} from "lucide-react";
import type { SubmissionFormat, EvaluationMethod, Assignment } from "../data/learning";

export const submissionFormatLabel: Record<SubmissionFormat, string> = {
  mcq: "Multiple Choice Quiz",
  written: "Written Response",
  file_upload: "File Upload",
  image: "Image Submission",
  video: "Video Submission",
  audio: "Audio Recording",
  coding: "Coding Challenge",
  case_study: "Case Study",
  presentation: "Presentation",
  external_link: "External Link",
};

/** Short label for compact pills. */
export const submissionFormatShort: Record<SubmissionFormat, string> = {
  mcq: "MCQ",
  written: "Written",
  file_upload: "File",
  image: "Image",
  video: "Video",
  audio: "Audio",
  coding: "Code",
  case_study: "Case Study",
  presentation: "Slides",
  external_link: "Link",
};

export const submissionFormatIcon: Record<SubmissionFormat, LucideIcon> = {
  mcq: ListChecks,
  written: PenLine,
  file_upload: FileUp,
  image: ImageIcon,
  video: Video,
  audio: Mic,
  coding: Code,
  case_study: ClipboardList,
  presentation: Presentation,
  external_link: LinkIcon,
};

export const submissionFormatTone: Record<SubmissionFormat, string> = {
  mcq: "bg-sky-50 text-sky-600",
  written: "bg-slate-100 text-slate-600",
  file_upload: "bg-indigo-50 text-indigo-600",
  image: "bg-fuchsia-50 text-fuchsia-600",
  video: "bg-rose-50 text-rose-600",
  audio: "bg-amber-50 text-amber-600",
  coding: "bg-slate-900 text-slate-100",
  case_study: "bg-emerald-50 text-emerald-600",
  presentation: "bg-violet-50 text-violet-600",
  external_link: "bg-teal-50 text-teal-600",
};

/** One-line instruction shown to the learner near the submission surface. */
export const submissionFormatBlurb: Record<SubmissionFormat, string> = {
  mcq: "Answer the multiple-choice questions — scored automatically on submit.",
  written: "Compose a written response in the editor below.",
  file_upload: "Attach your document (PDF, Word, PowerPoint, spreadsheet, or ZIP).",
  image: "Attach an image of your work.",
  video: "Attach a video recording of your submission.",
  audio: "Attach an audio recording of your response.",
  coding: "Write your solution — automated tests run on submit before instructor review.",
  case_study: "Write up your case analysis, and optionally attach supporting files.",
  presentation: "Attach your presentation slides.",
  external_link: "Paste a link to your published work (e.g. a repo, doc, or portfolio).",
};

export const evaluationMethodLabel: Record<EvaluationMethod, string> = {
  auto: "Automatically graded",
  manual: "Manually reviewed",
  ai_assisted: "AI-assisted grading",
  rubric: "Rubric-based",
};

/** The submission format an assignment uses, honoring legacy `type: "coding"`. */
export function formatOf(assignment: Assignment): SubmissionFormat {
  if (assignment.submissionFormat) return assignment.submissionFormat;
  if (assignment.type === "coding") return "coding";
  return "written";
}

export interface EvaluationProfile {
  evaluationMethod: EvaluationMethod;
  /** System scores the submission with no human step (MCQ). */
  autoScored: boolean;
  /** A rubric is used for scoring. */
  usesRubric: boolean;
  /** Plagiarism / similarity signal is meaningful (text-bearing formats). */
  showsPlagiarism: boolean;
  /** Automated test pass-rate signal is meaningful (coding). */
  showsAutoTests: boolean;
  /** Submission is a media artifact previewed rather than read as text. */
  isMedia: boolean;
  /** Submission is a file/link reference rather than inline content. */
  isFile: boolean;
}

const TEXT_DOC_FORMATS: SubmissionFormat[] = ["written", "case_study", "file_upload", "presentation"];
const MEDIA_FORMATS: SubmissionFormat[] = ["image", "video", "audio"];
const FILE_FORMATS: SubmissionFormat[] = ["file_upload", "image", "video", "audio", "presentation"];

/**
 * Single source of truth for how a given submission format is evaluated and which grading
 * signals apply. Every surface (learner card, trainer panel, detail page, authoring) reads
 * this so behavior and messaging stay consistent. An assignment may override the displayed
 * `evaluationMethod` label; signal flags are always derived from the format.
 */
export function deriveEvaluation(
  format: SubmissionFormat,
  aiGradingEnabled: boolean,
  explicit?: EvaluationMethod
): EvaluationProfile {
  const autoScored = format === "mcq";
  const usesRubric = !autoScored;
  const showsPlagiarism = TEXT_DOC_FORMATS.includes(format);
  const showsAutoTests = format === "coding";
  const isMedia = MEDIA_FORMATS.includes(format);
  const isFile = FILE_FORMATS.includes(format);

  let evaluationMethod: EvaluationMethod;
  if (explicit) {
    evaluationMethod = explicit;
  } else if (autoScored) {
    evaluationMethod = "auto";
  } else if (showsPlagiarism || showsAutoTests) {
    evaluationMethod = aiGradingEnabled ? "ai_assisted" : "manual";
  } else {
    evaluationMethod = "manual";
  }

  return { evaluationMethod, autoScored, usesRubric, showsPlagiarism, showsAutoTests, isMedia, isFile };
}
