import { useState } from "react";
import { ChevronRight, Landmark, Wallet } from "lucide-react";

interface PaymentMethodModalProps {
  onClose: () => void;
  onPaid: () => void;
}

const paymentMethods = [
  { id: "axis", label: "Axis Bank", detail: "**** **** **** 8395", brand: "MC" },
  { id: "hdfc", label: "HDFC Bank", detail: "**** **** **** 6246", brand: "VISA" },
  { id: "gpay", label: "Google Pay", detail: "", brand: "GPAY" },
  { id: "phonepe", label: "PhonePe", detail: "", brand: "PHPE" },
] as const;

export default function PaymentMethodModal({ onClose, onPaid }: PaymentMethodModalProps) {
  const [selected, setSelected] = useState<string>("axis");
  const trId = "23456780987654";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="bg-[#12294f] px-6 py-5 text-white">
          <p className="text-base font-semibold">Pay.easebuzz.in</p>
          <p className="text-xs text-slate-300">Tr ID: {trId}</p>
        </div>

        <div className="px-6 py-6">
          <h3 className="text-base font-semibold text-slate-900">Select Payment Method</h3>

          <div className="mt-4 flex flex-col gap-3">
            {paymentMethods.map((method) => (
              <button
                key={method.id}
                onClick={() => setSelected(method.id)}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm ${
                  selected === method.id
                    ? "border-sky-400 bg-sky-50"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <BrandBadge brand={method.brand} />
                <span className="text-slate-700">{method.label}</span>
                {method.detail && <span className="text-slate-400">{method.detail}</span>}
              </button>
            ))}

            <button className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm text-slate-700 hover:border-slate-300">
              <span className="flex items-center gap-3">
                <Wallet size={20} className="text-sky-500" />
                Wallet
              </span>
              <ChevronRight size={16} className="text-slate-400" />
            </button>

            <button className="flex items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-left text-sm text-slate-700 hover:border-slate-300">
              <span className="flex items-center gap-3">
                <Landmark size={20} className="text-sky-500" />
                Net Banking
              </span>
              <ChevronRight size={16} className="text-slate-400" />
            </button>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={onPaid}
              className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
            >
              Pay Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function BrandBadge({ brand }: { brand: string }) {
  const colors: Record<string, string> = {
    MC: "bg-gradient-to-r from-rose-500 to-amber-400",
    VISA: "bg-slate-800",
    GPAY: "bg-white border border-slate-200",
    PHPE: "bg-violet-600",
  };
  return (
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${colors[brand]}`}
    />
  );
}
