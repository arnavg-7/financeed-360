import { X } from "lucide-react";

interface AssessmentInstructionsModalProps {
  title?: string;
  questionCount: number;
  onClose: () => void;
  onBegin: () => void;
}

export default function AssessmentInstructionsModal({
  title = "Instructions",
  questionCount,
  onClose,
  onBegin,
}: AssessmentInstructionsModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
        <div className="flex items-start justify-between">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-4 text-sm leading-relaxed text-slate-600">
          <p>This test contains {questionCount} questions.</p>
          <p>
            Each question is provided with four responses (answers) - (A), (B), (C), and (D) of
            which one is correct. If you feel there is more than one correct response, mark the
            response you consider the best.
          </p>
          <p>
            All questions carry 2 marks. For each question for which a wrong answer has been
            given by the candidate 1/3 of the marks will be deducted as a penalty. If a question
            is left blank, i.e., no answer is given by the candidate, there will be no penalty for
            that question.
          </p>
          <p>You may use a blank sheet of paper for rough work.</p>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onBegin}
            className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
          >
            Begin Test
          </button>
        </div>
      </div>
    </div>
  );
}
