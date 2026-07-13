import { useEffect } from "react";
import { X, Download, Printer, MoreVertical, Menu, FileText } from "lucide-react";

interface PdfViewerModalProps {
  /** Document title, used for the toolbar filename and the page heading. */
  title: string;
  /** Optional lead paragraph (e.g. the lesson summary). */
  intro?: string;
  /** Small breadcrumb-style label under the page heading (e.g. course · module). */
  meta?: string;
  onClose: () => void;
}

/**
 * Dummy PDF viewer — mirrors the certificate viewer's dark chrome + white "paper" surface,
 * but renders placeholder document content for a course notes/reading item.
 */
export default function PdfViewerModal({ title, intro, meta, onClose }: PdfViewerModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const fileName = `${title.replace(/[^\w\s-]/g, "").trim() || "Document"}.pdf`;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#3c3c3c]">
      <div className="flex items-center justify-between px-6 py-3 text-white">
        <div className="flex min-w-0 items-center gap-3">
          <Menu size={18} className="shrink-0" />
          <span className="truncate text-sm">{fileName}</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span>1 / 2</span>
          <span className="rounded bg-white/10 px-3 py-1">100%</span>
        </div>
        <div className="flex items-center gap-5">
          <Download size={18} className="cursor-pointer" />
          <Printer size={18} className="cursor-pointer" />
          <MoreVertical size={18} className="cursor-pointer" />
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-slate-700 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center gap-6 overflow-auto p-8">
        <DocumentPage title={title} intro={intro} meta={meta} pageLabel="Page 1" />
        <DocumentPage title="" intro={undefined} meta={undefined} pageLabel="Page 2" continued />
      </div>
    </div>
  );
}

function DocumentPage({
  title,
  intro,
  meta,
  pageLabel,
  continued,
}: {
  title: string;
  intro?: string;
  meta?: string;
  pageLabel: string;
  continued?: boolean;
}) {
  return (
    <div className="relative flex aspect-[1/1.414] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-white px-12 py-10 shadow-2xl">
      {!continued ? (
        <>
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-50 text-rose-500">
              <FileText size={20} />
            </span>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
              {meta && <p className="text-xs uppercase tracking-wide text-slate-400">{meta}</p>}
            </div>
          </div>

          {intro && <p className="mt-5 text-sm leading-relaxed text-slate-600">{intro}</p>}

          <Heading>Overview</Heading>
          <Paragraph />
          <Paragraph short />

          <Heading>Key concepts</Heading>
          <Bullet />
          <Bullet />
          <Bullet short />
        </>
      ) : (
        <>
          <Heading first>Worked example</Heading>
          <Paragraph />
          <Paragraph short />
          <div className="my-4 rounded-lg border border-slate-100 bg-slate-50 p-5">
            <div className="h-2.5 w-1/3 rounded bg-slate-200" />
            <div className="mt-3 space-y-2">
              <div className="h-2 w-full rounded bg-slate-200/80" />
              <div className="h-2 w-11/12 rounded bg-slate-200/80" />
              <div className="h-2 w-4/5 rounded bg-slate-200/80" />
            </div>
          </div>
          <Heading>Summary</Heading>
          <Paragraph />
          <Bullet />
          <Bullet short />
        </>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 text-[11px] uppercase tracking-wide text-slate-300">
        <span>FinanceED 360</span>
        <span>{pageLabel}</span>
      </div>
    </div>
  );
}

function Heading({ children, first }: { children: React.ReactNode; first?: boolean }) {
  return (
    <h2 className={`${first ? "" : "mt-6"} text-sm font-semibold uppercase tracking-wide text-slate-700`}>
      {children}
    </h2>
  );
}

function Paragraph({ short }: { short?: boolean }) {
  return (
    <div className="mt-3 space-y-2">
      <div className="h-2.5 w-full rounded bg-slate-100" />
      <div className="h-2.5 w-full rounded bg-slate-100" />
      <div className={`h-2.5 rounded bg-slate-100 ${short ? "w-1/2" : "w-5/6"}`} />
    </div>
  );
}

function Bullet({ short }: { short?: boolean }) {
  return (
    <div className="mt-3 flex items-center gap-3">
      <span className="h-2 w-2 shrink-0 rounded-full bg-[#12294f]" />
      <div className={`h-2.5 rounded bg-slate-100 ${short ? "w-2/5" : "w-3/4"}`} />
    </div>
  );
}
