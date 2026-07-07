import { X, CheckCircle2 } from "lucide-react";

interface EnrollmentDisclaimerModalProps {
  certificateFee: number;
  onClose: () => void;
  onContinue: () => void;
}

export default function EnrollmentDisclaimerModal({
  certificateFee,
  onClose,
  onContinue,
}: EnrollmentDisclaimerModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Enrollment Disclaimer</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          Want an official certificate after completing the course? A fee of{" "}
          <span className="font-semibold text-slate-900">₹{certificateFee.toLocaleString("en-IN")}/-</span>{" "}
          applies for the certificate.
        </p>

        <div className="mt-4 flex flex-col gap-3 rounded-xl bg-slate-50 p-4">
          <DisclaimerItem text="Course enrollment is completely free" />
          <DisclaimerItem text="Payment required only if you want the certificate" />
          <DisclaimerItem text="Full access to all course materials and content" />
        </div>

        <p className="mt-4 text-sm italic text-rose-500">
          The certificate is optional and can be purchased after you complete the course.
        </p>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onContinue}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Continue Enrollment
          </button>
        </div>
      </div>
    </div>
  );
}

function DisclaimerItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-700">
      <CheckCircle2 size={16} className="shrink-0 text-emerald-500" />
      {text}
    </div>
  );
}
