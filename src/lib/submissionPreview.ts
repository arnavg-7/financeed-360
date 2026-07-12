import type { SubmissionFile } from "../data/learning";

/** How a submitted file can be rendered inline in the grading view. */
export type PreviewKind = "pdf" | "image" | "video" | "audio" | "other";

const IMAGE_EXT = new Set(["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg", "heic", "tiff", "tif"]);
const VIDEO_EXT = new Set(["mp4", "mov", "webm", "m4v", "ogv", "avi", "mkv"]);
const AUDIO_EXT = new Set(["mp3", "wav", "m4a", "aac", "ogg", "oga", "flac"]);

/** Classify a submitted file by its extension/kind so the grading view can pick a viewer. */
export function previewKindOf(file: Pick<SubmissionFile, "name" | "kind">): PreviewKind {
  const ext = (file.name.split(".").pop() ?? file.kind).toLowerCase();
  if (ext === "pdf") return "pdf";
  if (IMAGE_EXT.has(ext)) return "image";
  if (VIDEO_EXT.has(ext)) return "video";
  if (AUDIO_EXT.has(ext)) return "audio";
  return "other";
}

/** Whether a file can be previewed inline (has a usable URL and a known media kind). */
export function isPreviewable(file: SubmissionFile): boolean {
  return Boolean(file.url) && previewKindOf(file) !== "other";
}
