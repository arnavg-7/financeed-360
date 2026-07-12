import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check, X } from "lucide-react";

interface Option {
  id: string;
  label: string;
  sublabel?: string;
}

interface CourseMultiSelectProps {
  options: Option[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  placeholder?: string;
  className?: string;
}

/** Dropdown checklist for assigning a set of courses to a single trainer, with removable chips below. */
export default function CourseMultiSelect({
  options,
  selectedIds,
  onToggle,
  placeholder = "Select courses",
  className = "",
}: CourseMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const selectedSet = new Set(selectedIds);
  const label = selectedIds.length === 0 ? placeholder : `${selectedIds.length} course${selectedIds.length === 1 ? "" : "s"} selected`;

  return (
    <div className={className}>
      <div ref={containerRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <span className={selectedIds.length === 0 ? "text-slate-400" : ""}>{label}</span>
          <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && (
          <ul
            role="listbox"
            className="absolute left-0 right-0 z-20 mt-2 max-h-64 overflow-y-auto rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
          >
            {options.length === 0 && <li className="px-4 py-2.5 text-sm text-slate-400">No courses available.</li>}
            {options.map((option) => {
              const active = selectedSet.has(option.id);
              return (
                <li key={option.id} role="option" aria-selected={active}>
                  <button
                    type="button"
                    onClick={() => onToggle(option.id)}
                    className={`flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors ${
                      active ? "bg-sky-50 text-slate-900" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        active ? "border-[#12294f] bg-[#12294f] text-white" : "border-slate-300 text-transparent"
                      }`}
                    >
                      <Check size={11} />
                    </span>
                    <span className="flex-1 truncate">
                      {option.label}
                      {option.sublabel && <span className="ml-1.5 text-xs text-slate-400">{option.sublabel}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {selectedIds.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {options
            .filter((o) => selectedSet.has(o.id))
            .map((option) => (
              <span
                key={option.id}
                className="flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-700"
              >
                {option.label}
                <button type="button" onClick={() => onToggle(option.id)} className="text-sky-400 hover:text-sky-600">
                  <X size={12} />
                </button>
              </span>
            ))}
        </div>
      )}
    </div>
  );
}
