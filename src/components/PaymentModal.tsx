import { useState } from "react";
import { X, IndianRupee } from "lucide-react";
import PaymentMethodModal from "./PaymentMethodModal";

interface PaymentModalProps {
  fee: number;
  onClose: () => void;
  onPaid: () => void;
}

export default function PaymentModal({ fee, onClose, onPaid }: PaymentModalProps) {
  const [step, setStep] = useState<"confirm" | "method">("confirm");

  if (step === "method") {
    return <PaymentMethodModal onClose={onClose} onPaid={onPaid} />;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Payment for Certificate</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <p className="mt-4 text-sm text-slate-600">
          Please confirm your payment details to receive the official certificate
        </p>

        <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <IndianRupee size={16} />
          Certificate Fee: <span className="font-semibold text-rose-500">₹{fee.toLocaleString("en-IN")}/-</span>
        </div>

        <p className="mt-3 text-sm italic text-slate-500">
          The certificate will be issued upon successful payment.
        </p>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => setStep("method")}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Proceed to Pay
          </button>
        </div>
      </div>
    </div>
  );
}
