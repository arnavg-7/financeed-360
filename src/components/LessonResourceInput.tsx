import { useRef, useState } from "react";
import {
  Upload,
  Paperclip,
  X,
  ExternalLink,
  RefreshCw,
  Link as LinkIcon,
  Video,
  FileText,
  MousePointerClick,
  Radio,
} from "lucide-react";
import type { LessonType, LessonResource } from "../data/learning";

/** Type-adaptive upload config. No backend, so an upload only captures the chosen file's name. */
const RESOURCE_CONFIG: Record<LessonType, { label: string; hint: string; accept: string; Icon: typeof Video }> = {
  video: { label: "Upload video", hint: "MP4, MOV or a streaming link file", accept: "video/*", Icon: Video },
  reading: { label: "Upload document", hint: "PDF, DOC or DOCX", accept: ".pdf,.doc,.docx,.txt", Icon: FileText },
  interactive: { label: "Upload resource", hint: "Any interactive package or file", accept: "*", Icon: MousePointerClick },
  live: { label: "Attach session material", hint: "Slides, agenda, or a meeting link file", accept: "*", Icon: Radio },
};

/** Formats a duration in seconds to the app's lesson-duration style, e.g. "1h 05m", "3m 20s", "45s". */
function formatDuration(totalSeconds: number): string {
  const s = Math.round(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return sec > 0 ? `${m}m ${String(sec).padStart(2, "0")}s` : `${m}m`;
  return `${sec}s`;
}

/** Reads the real duration from a video file via its metadata; resolves null if unavailable. */
function detectVideoDuration(file: File): Promise<string | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      URL.revokeObjectURL(url);
      resolve(Number.isFinite(video.duration) && video.duration > 0 ? formatDuration(video.duration) : null);
    };
    video.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    video.src = url;
  });
}

interface LessonResourceInputProps {
  /** Current lesson type — drives accepted file types and labels. */
  type: LessonType;
  /** The lesson's existing resource (link or file), or null when none is attached. */
  value: LessonResource | null;
  onChange: (resource: LessonResource | null) => void;
  /** Called with the auto-detected duration when a video file is uploaded. */
  onDurationDetected?: (duration: string) => void;
}

/**
 * Shared lesson-content attachment control used by both the admin and trainer course editors.
 * Shows an existing link/file so it can be viewed, removed, or replaced, and lets the author
 * switch between attaching an external link or uploading a file.
 *
 * NOTE: mount with `key={type}` so switching a lesson's type resets the control cleanly.
 */
export default function LessonResourceInput({ type, value, onChange, onDurationDetected }: LessonResourceInputProps) {
  const [mode, setMode] = useState<"upload" | "link">(value?.url ? "link" : "upload");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const config = RESOURCE_CONFIG[type];
  const linkUrl = value?.url ?? "";

  function switchMode(next: "upload" | "link") {
    if (next === mode) return;
    setMode(next);
    onChange(null); // a resource is mode-specific — clear it when switching between link and file
  }

  function onLinkChange(url: string) {
    const trimmed = url.trim();
    onChange(trimmed ? { name: trimmed, kind: type, url: trimmed } : null);
  }

  function onFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // reset so re-picking the same file still fires onChange
    if (!file) return;
    onChange({ name: file.name, kind: type });
    // Video duration is derived from the file rather than typed in.
    if (type === "video" && onDurationDetected) {
      detectVideoDuration(file).then((detected) => {
        if (detected) onDurationDetected(detected);
      });
    }
  }

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="block text-sm font-medium text-slate-800">
          {mode === "link" ? "Content link" : config.label}
        </label>
        <div className="flex rounded-lg bg-slate-100 p-0.5 text-xs font-medium">
          <button
            type="button"
            onClick={() => switchMode("upload")}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              mode === "upload" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Upload
          </button>
          <button
            type="button"
            onClick={() => switchMode("link")}
            className={`rounded-md px-2.5 py-1 transition-colors ${
              mode === "link" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            Link
          </button>
        </div>
      </div>

      {mode === "link" ? (
        <>
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 focus-within:border-slate-400">
            <LinkIcon size={15} className="shrink-0 text-slate-400" />
            <input
              value={linkUrl}
              onChange={(e) => onLinkChange(e.target.value)}
              placeholder="https://youtu.be/… or a document / streaming URL"
              className="w-full text-sm text-slate-700 outline-none placeholder:text-slate-400"
            />
            {linkUrl && (
              <>
                <a
                  href={linkUrl}
                  target="_blank"
                  rel="noreferrer"
                  title="Open link in a new tab"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  <ExternalLink size={14} />
                </a>
                <button
                  type="button"
                  onClick={() => onChange(null)}
                  title="Remove link"
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-rose-500"
                >
                  <X size={14} />
                </button>
              </>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-400">
            Paste a YouTube, Vimeo, document, or direct streaming link — no upload needed.
          </p>
        </>
      ) : (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept={config.accept}
            onChange={onFilePicked}
            className="hidden"
          />
          {value ? (
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <Paperclip size={14} className="shrink-0 text-slate-400" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{value.name}</span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Replace file"
                className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-200 hover:text-slate-700"
              >
                <RefreshCw size={13} />
                Replace
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                title="Remove file"
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-200 hover:text-rose-500"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 px-4 py-3 text-sm font-medium text-slate-500 hover:border-slate-400 hover:bg-slate-50"
            >
              <Upload size={15} />
              {config.label}
            </button>
          )}
          <p className="mt-1.5 text-xs text-slate-400">{config.hint}</p>
        </>
      )}
    </div>
  );
}
