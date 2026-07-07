import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ChevronDown, Upload, CheckCircle2 } from "lucide-react";
import type { CourseDetail } from "../data/courses";

interface EnrollmentModalProps {
  course: CourseDetail;
  onClose: () => void;
  onSubmitted: () => void;
}

const backgroundOptions = ["Student", "Working Professional", "Finance Professional", "Other"];
const familiarityOptions = ["Beginner", "Intermediate", "Advanced"];

export default function EnrollmentModal({ course, onClose, onSubmitted }: EnrollmentModalProps) {
  const navigate = useNavigate();
  const [submitted, setSubmitted] = useState(false);
  const [background, setBackground] = useState("");
  const [familiarity, setFamiliarity] = useState("");
  const [goal, setGoal] = useState("");
  const [fileName, setFileName] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [countdown, setCountdown] = useState(5);

  const canSubmit = background && familiarity && goal && fileName && confirmed;

  useEffect(() => {
    if (!submitted) return;
    if (countdown === 0) {
      onSubmitted();
      onClose();
      navigate(`/courses/${course.id}`);
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [submitted, countdown, navigate, onClose, onSubmitted, course.id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        {!submitted ? (
          <>
            <div className="flex items-center gap-3 border-b border-slate-100 px-8 py-5">
              <button onClick={onClose} className="text-slate-500 hover:text-slate-800">
                <ArrowLeft size={20} />
              </button>
              <h2 className="text-lg font-semibold text-slate-900">Complete Your Enrollment</h2>
            </div>

            <div className="grid flex-1 grid-cols-1 gap-10 overflow-y-auto px-8 py-8 lg:grid-cols-2">
              <div>
                <h3 className="text-2xl font-semibold text-slate-900">{course.title}</h3>
                <p className="mt-3 text-sm text-slate-500">Just a few more details to get you started!</p>
              </div>

              <div className="flex flex-col gap-5">
                <Field label="What is your current background?" required>
                  <SelectInput
                    value={background}
                    onChange={setBackground}
                    options={backgroundOptions}
                  />
                </Field>

                <Field label="How would you rate your familiarity with this subject?" required>
                  <SelectInput
                    value={familiarity}
                    onChange={setFamiliarity}
                    options={familiarityOptions}
                  />
                </Field>

                <Field label="What do you hope to learn from this course?" required>
                  <textarea
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="Enter"
                    rows={3}
                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-slate-400"
                  />
                </Field>

                <Field label="Upload Degree/Diploma of Financial Practice" required>
                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-400 hover:border-slate-300">
                    <span className={fileName ? "text-slate-700" : ""}>{fileName || "Upload"}</span>
                    <Upload size={16} />
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
                    />
                  </label>
                </Field>

                <label className="flex items-start gap-3 text-sm text-slate-600">
                  <input
                    type="checkbox"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300"
                  />
                  I confirm that the information provided is true to the best of my knowledge, and I
                  agree to follow the course guidelines and prerequisites.
                </label>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 px-8 py-5">
              <button
                onClick={() => canSubmit && setSubmitted(true)}
                disabled={!canSubmit}
                className="rounded-xl bg-[#12294f] px-6 py-3 text-sm font-medium text-white hover:bg-[#0d1f3d] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Submit
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 px-8 py-20 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50">
              <CheckCircle2 size={34} className="text-emerald-500" />
            </span>
            <h3 className="text-lg font-semibold text-slate-900">Application Submitted</h3>
            <p className="max-w-xs text-sm text-slate-500">
              Application has been submitted, and has been sent for review
            </p>
            <p className="mt-4 text-sm text-slate-400">
              You will be redirected to the course page in{" "}
              <span className="font-semibold text-sky-600">{countdown} Seconds</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-slate-800">
        {label}
        {required && <span className="text-rose-500">*</span>}
      </label>
      {children}
    </div>
  );
}

function SelectInput({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: string[];
}) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-700 outline-none focus:border-slate-400"
      >
        <option value="" disabled>
          Select
        </option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <ChevronDown
        size={16}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
      />
    </div>
  );
}
