import { useState } from "react";
import { X, ChevronDown } from "lucide-react";
import type { Faq } from "../data/tickets";

interface FaqModalProps {
  faqs: Faq[];
  onClose: () => void;
}

export default function FaqModal({ faqs, onClose }: FaqModalProps) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-xl rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Frequently Asked Questions</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 flex max-h-[60vh] flex-col divide-y divide-slate-100 overflow-y-auto">
          {faqs.map((faq, idx) => {
            const open = openIndex === idx;
            return (
              <div key={faq.question} className="py-4">
                <button
                  onClick={() => setOpenIndex(open ? -1 : idx)}
                  className="flex w-full items-center justify-between text-left"
                >
                  <span className="text-sm font-semibold text-slate-800">{faq.question}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 text-slate-400 transition-transform ${
                      open ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {open && (
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
