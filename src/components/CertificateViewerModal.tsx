import { X, Download, Printer, MoreVertical, Menu } from "lucide-react";

interface CertificateViewerModalProps {
  studentName: string;
  onClose: () => void;
}

export default function CertificateViewerModal({
  studentName,
  onClose,
}: CertificateViewerModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[#3c3c3c]">
      <div className="flex items-center justify-between px-6 py-3 text-white">
        <div className="flex items-center gap-4">
          <Menu size={18} />
          <span className="text-sm">Certificate.pdf</span>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span>1 / 1</span>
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

      <div className="flex flex-1 items-center justify-center overflow-auto p-8">
        <div className="relative aspect-[4/3] w-full max-w-3xl overflow-hidden rounded-lg bg-white shadow-2xl">
          <div className="absolute -left-10 -top-10 h-40 w-64 -rotate-12 bg-gradient-to-br from-blue-700 to-blue-400" />
          <div className="absolute -bottom-10 -right-10 h-40 w-64 -rotate-12 bg-gradient-to-br from-blue-700 to-blue-400" />

          <div className="relative flex h-full flex-col items-center justify-center gap-6 px-12 py-10 text-center">
            <div>
              <h1 className="text-4xl font-serif tracking-wide text-slate-800">CERTIFICATE</h1>
              <p className="text-lg font-serif tracking-[0.3em] text-slate-800">OF ACHIEVEMENT</p>
            </div>
            <p className="text-xs uppercase tracking-widest text-slate-500">
              This certificate is proudly presented to
            </p>
            <p className="border-b border-slate-300 px-8 pb-2 font-serif text-3xl italic text-slate-800">
              {studentName}
            </p>
            <p className="max-w-md text-xs leading-relaxed text-slate-500">
              Lorem ipsum dolor sit amet, consectetuer adipiscing elit, sed diam nonummy nibh
              euismod tincidunt ut laoreet dolore magna aliquam erat volutpat.
            </p>
            <div className="mt-4 flex w-full items-center justify-between px-10">
              <Signature name="Rufus Stewart" role="Representatives" />
              <span className="h-14 w-14 rounded-full border-4 border-slate-200" />
              <Signature name="Olivia Wilson" role="Representatives" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Signature({ name, role }: { name: string; role: string }) {
  return (
    <div className="text-center">
      <p className="font-signature text-xl italic text-slate-700">Signature</p>
      <div className="mt-1 w-32 border-t border-slate-300 pt-1">
        <p className="text-xs font-semibold text-slate-800">{name}</p>
        <p className="text-[10px] uppercase tracking-wide text-slate-400">{role}</p>
      </div>
    </div>
  );
}
