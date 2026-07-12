import { useState } from "react";
import { FileText, ImageIcon, Film, Music, ExternalLink, Download } from "lucide-react";
import type { SubmissionFile, SubmissionFormat } from "../../data/learning";
import { previewKindOf, isPreviewable, type PreviewKind } from "../../lib/submissionPreview";

interface SubmissionPreviewProps {
  files?: SubmissionFile[];
  text?: string;
  url?: string;
  format: SubmissionFormat;
}

const KIND_ICON: Record<PreviewKind, typeof FileText> = {
  pdf: FileText,
  image: ImageIcon,
  video: Film,
  audio: Music,
  other: FileText,
};

/** Renders one previewable file inline (PDF in a viewer, image, video, or audio). */
function FileViewer({ file }: { file: SubmissionFile }) {
  const kind = previewKindOf(file);
  if (!file.url) return null;
  if (kind === "pdf") {
    // <object> renders the browser's native PDF viewer when available, and shows the fallback
    // child otherwise (e.g. environments without a bundled PDF plugin) — never a blank frame.
    return (
      <object data={file.url} type="application/pdf" className="h-[560px] w-full bg-white">
        <div className="flex h-[560px] flex-col items-center justify-center gap-3 p-8 text-center">
          <FileText size={32} className="text-slate-300" />
          <p className="text-sm text-slate-500">Inline PDF preview isn't available in this browser.</p>
          <a
            href={file.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#12294f] px-4 py-2 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            <ExternalLink size={14} />
            Open PDF in new tab
          </a>
        </div>
      </object>
    );
  }
  if (kind === "image") {
    return (
      <div className="flex max-h-[560px] justify-center overflow-auto bg-slate-900/5 p-4">
        <img src={file.url} alt={file.name} className="max-h-[520px] max-w-full rounded object-contain" />
      </div>
    );
  }
  if (kind === "video") {
    return <video src={file.url} controls className="max-h-[560px] w-full bg-black" />;
  }
  if (kind === "audio") {
    return (
      <div className="p-6">
        <audio src={file.url} controls className="w-full" />
      </div>
    );
  }
  return null;
}

/**
 * The grading-view preview of a learner's submission. Previews real uploaded files inline
 * (PDF viewer, image, video, audio) when an in-session URL is available; otherwise falls back
 * to a name/kind chip. Also handles written text and external-link submissions.
 */
export default function SubmissionPreview({ files, text, url, format }: SubmissionPreviewProps) {
  const previewable = (files ?? []).filter(isPreviewable);
  const [activeIndex, setActiveIndex] = useState(0);

  if (previewable.length > 0) {
    const active = previewable[Math.min(activeIndex, previewable.length - 1)];
    const ActiveIcon = KIND_ICON[previewKindOf(active)];
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200">
        <div className="flex items-center justify-between gap-3 bg-slate-800 px-4 py-2.5">
          <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-slate-100">
            <ActiveIcon size={15} className="shrink-0 text-slate-300" />
            <span className="truncate">{active.name}</span>
          </span>
          <a
            href={active.url}
            download={active.name}
            className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-200 hover:bg-white/10"
          >
            <Download size={13} />
            Download
          </a>
        </div>
        <FileViewer file={active} />
        {previewable.length > 1 && (
          <div className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 p-2">
            {previewable.map((f, i) => {
              const TabIcon = KIND_ICON[previewKindOf(f)];
              const on = i === Math.min(activeIndex, previewable.length - 1);
              return (
                <button
                  key={i}
                  onClick={() => setActiveIndex(i)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium ${
                    on ? "bg-[#12294f] text-white" : "bg-white text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <TabIcon size={12} />
                  <span className="max-w-[140px] truncate">{f.name}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // Files present but not previewable (no URL / unknown kind, e.g. seeded/mock submissions).
  if (files && files.length > 0) {
    return (
      <div className="flex flex-col gap-2">
        {files.map((f, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2">
            <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">{f.kind}</span>
            <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{f.name}</span>
            <span className="text-xs text-slate-400">no in-session preview</span>
          </div>
        ))}
      </div>
    );
  }

  if (url) {
    return (
      <a
        href={url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-teal-700 hover:bg-slate-50"
      >
        <ExternalLink size={14} />
        {url}
      </a>
    );
  }

  if (text) {
    return (
      <p
        className={`max-h-52 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-slate-600 ${
          format === "coding" ? "rounded-lg bg-slate-900 p-3 font-mono text-slate-100" : ""
        }`}
      >
        {text}
      </p>
    );
  }

  return <p className="text-sm italic text-slate-400">No submission content was captured for this attempt.</p>;
}
