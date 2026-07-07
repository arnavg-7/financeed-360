import { useState } from "react";
import { X, Star } from "lucide-react";

interface FeedbackModalProps {
  ticketSubject: string;
  onClose: () => void;
  onSubmit: () => void;
}

export default function FeedbackModal({ ticketSubject, onClose, onSubmit }: FeedbackModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Leave Feedback</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-500">{ticketSubject}</p>

        <div className="mt-5 flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} onClick={() => setRating(value)}>
              <Star
                size={28}
                className={value <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
              />
            </button>
          ))}
        </div>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Tell us more about your experience"
          rows={4}
          className="mt-5 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400"
        />

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => rating > 0 && onSubmit()}
            disabled={rating === 0}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit Feedback
          </button>
        </div>
      </div>
    </div>
  );
}
