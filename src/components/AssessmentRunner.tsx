import { useEffect, useState } from "react";
import { ChevronDown, Globe, Timer } from "lucide-react";
import Logo from "./Logo";
import type { AssessmentQuestion } from "../data/courses";

const QUESTION_SECONDS = 30;
const OPTION_LETTERS = ["A", "B", "C", "D"];

type QuestionCategory = "answered" | "markedForReview" | "markedAnswered" | "notAnswered" | "notVisited";

interface AssessmentRunnerProps {
  title: string;
  questions: AssessmentQuestion[];
  onEndTest: () => void;
  onSubmit: (answers: (number | null)[]) => void;
}

export default function AssessmentRunner({ title, questions, onEndTest, onSubmit }: AssessmentRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(questions.length).fill(null));
  const [marked, setMarked] = useState<boolean[]>(() => Array(questions.length).fill(false));
  const [visited, setVisited] = useState<boolean[]>(() => {
    const initial = Array(questions.length).fill(false);
    if (questions.length > 0) initial[0] = true;
    return initial;
  });
  const [secondsLeft, setSecondsLeft] = useState(QUESTION_SECONDS);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

  useEffect(() => {
    setSecondsLeft(QUESTION_SECONDS);
  }, [currentIndex]);

  useEffect(() => {
    if (showSubmitConfirm) return;
    if (secondsLeft <= 0) {
      goNext();
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, showSubmitConfirm]);

  const question = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  function goToQuestion(index: number) {
    setCurrentIndex(index);
    setVisited((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
  }

  function goNext() {
    if (isLast) {
      setShowSubmitConfirm(true);
      return;
    }
    goToQuestion(currentIndex + 1);
  }

  function selectAnswer(optionIndex: number) {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = optionIndex;
      return next;
    });
  }

  function toggleMarkForReview() {
    setMarked((prev) => {
      const next = [...prev];
      next[currentIndex] = !next[currentIndex];
      return next;
    });
  }

  function categoryFor(index: number): QuestionCategory {
    const isAnswered = answers[index] != null;
    if (marked[index] && isAnswered) return "markedAnswered";
    if (marked[index]) return "markedForReview";
    if (isAnswered) return "answered";
    if (visited[index]) return "notAnswered";
    return "notVisited";
  }

  const counts = questions.reduce(
    (acc, _q, index) => {
      acc[categoryFor(index)] += 1;
      return acc;
    },
    { answered: 0, markedForReview: 0, markedAnswered: 0, notAnswered: 0, notVisited: 0 } as Record<
      QuestionCategory,
      number
    >
  );

  const answeredCount = answers.filter((a) => a != null).length;
  const skippedCount = questions.length - answeredCount;

  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  return (
    <div className="min-h-screen bg-[#eef1f5] p-6">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-6">
        <div className="flex items-center justify-between rounded-2xl bg-white px-8 py-5">
          <Logo />
          <button
            onClick={onEndTest}
            className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            End Test
          </button>
        </div>

        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="w-full shrink-0 rounded-2xl bg-white p-6 lg:w-80">
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>

            <div className="mt-4 grid grid-cols-5 gap-2">
              {questions.map((_q, index) => (
                <QuestionButton
                  key={index}
                  index={index}
                  active={index === currentIndex}
                  category={categoryFor(index)}
                  onClick={() => goToQuestion(index)}
                />
              ))}
            </div>

            <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-4 text-sm">
              <LegendRow label="Answerd" tone="answered" count={counts.answered} />
              <LegendRow label="Marked for Review" tone="markedForReview" count={counts.markedForReview} />
              <LegendRow label="Marked & Answered" tone="markedAnswered" count={counts.markedAnswered} />
              <LegendRow label="Not Visited" tone="notVisited" count={counts.notVisited} />
              <LegendRow label="Not Answered" tone="notAnswered" count={counts.notAnswered} />
            </div>
          </div>

          <div className="flex-1 rounded-2xl bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-lg font-semibold text-slate-900">Question {currentIndex + 1}</h2>
                <span className="flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-sm text-slate-600">
                  <Globe size={15} />
                  English
                  <ChevronDown size={14} />
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-sm font-medium text-slate-600">
                <Timer size={16} />
                {minutes}:{seconds}
              </span>
            </div>

            <div className="mt-6 text-[15px] text-slate-700">
              <p>{question.question}</p>
              <ol className="mt-3 flex flex-col gap-1 pl-5 list-decimal">
                {question.options.map((option) => (
                  <li key={option}>{option}</li>
                ))}
              </ol>
              <p className="mt-4">Select the correct answer using the code given</p>
            </div>

            <h3 className="mt-8 text-base font-semibold text-slate-900">Select your Answers</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => {
                const selected = answers[currentIndex] === optionIndex;
                return (
                  <button
                    key={option}
                    onClick={() => selectAnswer(optionIndex)}
                    className={`flex items-center gap-3 rounded-xl border px-5 py-4 text-left text-sm ${
                      selected ? "border-sky-400 bg-sky-50" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-medium text-slate-600">
                      {OPTION_LETTERS[optionIndex]}
                    </span>
                    <span className="text-slate-700">{option}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 flex justify-end gap-3 border-t border-slate-100 pt-6">
              <button
                onClick={toggleMarkForReview}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {marked[currentIndex] ? "Unmark Review" : "Mark for Review"}
              </button>
              <button
                onClick={goNext}
                className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                {isLast ? "Finish Assessment" : "Next"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
          <div className="w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl">
            <h2 className="text-lg font-semibold text-slate-900">Want to Submit your Answers?</h2>
            <p className="mt-2 text-sm text-slate-500">No changes would be allowed after submission</p>

            <div className="mt-5 grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 px-4 py-4">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-sky-400" />
                <span className="flex-1 text-sm text-slate-700">Answered</span>
                <span className="text-sm font-semibold text-slate-900">{answeredCount}</span>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-4">
                <span className="h-4 w-4 shrink-0 rounded-full border-2 border-slate-300" />
                <span className="flex-1 text-sm text-slate-700">Skipped</span>
                <span className="text-sm font-semibold text-slate-900">{skippedCount}</span>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowSubmitConfirm(false)}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Go Back
              </button>
              <button
                onClick={() => onSubmit(answers)}
                className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d]"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const toneStyles: Record<QuestionCategory, string> = {
  answered: "border-sky-400 text-sky-600 bg-white",
  markedForReview: "border-emerald-400 text-emerald-600 bg-white",
  markedAnswered: "border-emerald-400 text-emerald-600 bg-white",
  notAnswered: "border-transparent text-slate-500 bg-slate-200",
  notVisited: "border-slate-200 text-slate-500 bg-white",
};

function QuestionButton({
  index,
  active,
  category,
  onClick,
}: {
  index: number;
  active: boolean;
  category: QuestionCategory;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-medium ${
        toneStyles[category]
      } ${active ? "ring-2 ring-slate-900" : ""}`}
    >
      {index + 1}
      {category === "markedForReview" && (
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-rose-500" />
      )}
    </button>
  );
}

function LegendRow({
  label,
  tone,
  count,
}: {
  label: string;
  tone: QuestionCategory;
  count: number;
}) {
  return (
    <div className="flex items-center gap-2 text-slate-600">
      <span className={`h-4 w-4 shrink-0 rounded border ${toneStyles[tone]}`} />
      <span className="flex-1">{label}</span>
      <span className="font-medium text-slate-900">{count}</span>
    </div>
  );
}
