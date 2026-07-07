import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { AssessmentQuestion } from "../../data/courses";

interface AnswerSheetViewProps {
  questions: AssessmentQuestion[];
  answers: (number | null)[];
  overallScore: number;
  overallTotal: number;
}

export default function AnswerSheetView({ questions, answers, overallScore, overallTotal }: AnswerSheetViewProps) {
  return (
    <div>
      <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
        <span className="text-sm font-medium text-slate-600">Overall Score</span>
        <span className="text-lg font-semibold text-slate-900">
          {overallScore}/{overallTotal}
        </span>
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {questions.map((question, qIndex) => {
          const selected = answers[qIndex] ?? null;
          const isCorrect = selected === question.correctIndex;
          const isUnanswered = selected === null;

          return (
            <div key={qIndex} className="rounded-xl border border-slate-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-semibold text-slate-800">
                  {qIndex + 1}. {question.question}
                </p>
                {isUnanswered ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-500">
                    <MinusCircle size={12} />
                    Not answered
                  </span>
                ) : isCorrect ? (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-600">
                    <CheckCircle2 size={12} />
                    Correct
                  </span>
                ) : (
                  <span className="flex shrink-0 items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-500">
                    <XCircle size={12} />
                    Incorrect
                  </span>
                )}
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {question.options.map((option, oIndex) => {
                  const isSelected = selected === oIndex;
                  const isCorrectOption = oIndex === question.correctIndex;
                  const tone = isCorrectOption
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : isSelected
                      ? "border-rose-300 bg-rose-50 text-rose-600"
                      : "border-slate-100 text-slate-500";
                  return (
                    <div key={oIndex} className={`rounded-lg border px-3 py-2 text-xs ${tone}`}>
                      {option}
                      {isCorrectOption && <span className="ml-1.5 font-semibold">· Correct answer</span>}
                      {isSelected && !isCorrectOption && <span className="ml-1.5 font-semibold">· Student's answer</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
