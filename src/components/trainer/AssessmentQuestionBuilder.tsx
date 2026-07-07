import { Plus, Trash2, CheckCircle2, Circle } from "lucide-react";
import { getLiveOutcomes } from "../../data/outcomes";

export interface QuestionDraftRow {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  outcomeIds: string[];
}

interface AssessmentQuestionBuilderProps {
  rows: QuestionDraftRow[];
  onChange: (rows: QuestionDraftRow[]) => void;
}

export function makeEmptyQuestionRow(): QuestionDraftRow {
  return {
    id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    question: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    outcomeIds: [],
  };
}

export default function AssessmentQuestionBuilder({ rows, onChange }: AssessmentQuestionBuilderProps) {
  function update(id: string, patch: Partial<QuestionDraftRow>) {
    onChange(rows.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function updateOption(id: string, optIndex: number, value: string) {
    onChange(
      rows.map((r) => (r.id === id ? { ...r, options: r.options.map((o, i) => (i === optIndex ? value : o)) } : r))
    );
  }
  function toggleOutcome(id: string, outcomeId: string) {
    onChange(
      rows.map((r) =>
        r.id === id
          ? {
              ...r,
              outcomeIds: r.outcomeIds.includes(outcomeId)
                ? r.outcomeIds.filter((o) => o !== outcomeId)
                : [...r.outcomeIds, outcomeId],
            }
          : r
      )
    );
  }
  function remove(id: string) {
    onChange(rows.filter((r) => r.id !== id));
  }
  function add() {
    onChange([...rows, makeEmptyQuestionRow()]);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-800">Questions</label>
        <span className="text-xs text-slate-400">{rows.length} question{rows.length === 1 ? "" : "s"}</span>
      </div>

      <div className="mt-3 flex flex-col gap-4">
        {rows.map((row, qIndex) => (
          <div key={row.id} className="rounded-xl border border-slate-100 p-4">
            <div className="flex items-start gap-3">
              <span className="mt-2.5 shrink-0 text-sm font-semibold text-slate-400">{qIndex + 1}.</span>
              <input
                value={row.question}
                onChange={(e) => update(row.id, { question: e.target.value })}
                placeholder="Question text"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-slate-400"
              />
              <button
                onClick={() => remove(row.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-rose-500"
              >
                <Trash2 size={16} />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 pl-7 sm:grid-cols-2">
              {row.options.map((option, oIndex) => {
                const isCorrect = row.correctIndex === oIndex;
                return (
                  <div key={oIndex} className="flex items-center gap-2">
                    <button
                      onClick={() => update(row.id, { correctIndex: oIndex })}
                      title="Mark as correct answer"
                      className={`shrink-0 ${isCorrect ? "text-emerald-500" : "text-slate-300 hover:text-slate-400"}`}
                    >
                      {isCorrect ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                    </button>
                    <input
                      value={option}
                      onChange={(e) => updateOption(row.id, oIndex, e.target.value)}
                      placeholder={`Option ${String.fromCharCode(65 + oIndex)}`}
                      className={`flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-slate-400 ${
                        isCorrect ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-slate-200 text-slate-700"
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5 pl-7">
              {getLiveOutcomes().map((o) => {
                const active = row.outcomeIds.includes(o.id);
                return (
                  <button
                    key={o.id}
                    onClick={() => toggleOutcome(row.id, o.id)}
                    className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                      active ? "border-sky-400 bg-sky-50 text-sky-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    }`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={add}
        className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <Plus size={15} />
        Add Question
      </button>
    </div>
  );
}
