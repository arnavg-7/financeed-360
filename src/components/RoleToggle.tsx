import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronDown, Check, GraduationCap, Presentation, ShieldCheck, type LucideIcon } from "lucide-react";
import { useRole, type Role } from "../context/RoleContext";

const options: { value: Role; label: string; to: string; Icon: LucideIcon }[] = [
  { value: "learner", label: "Learner", to: "/", Icon: GraduationCap },
  { value: "trainer", label: "Trainer", to: "/trainer", Icon: Presentation },
  { value: "admin", label: "Admin", to: "/admin", Icon: ShieldCheck },
];

export default function RoleToggle({ className = "" }: { className?: string }) {
  const { role, setRole } = useRole();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current = options.find((o) => o.value === role) ?? options[0];
  const CurrentIcon = current.Icon;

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

  function select(option: (typeof options)[number]) {
    setRole(option.value);
    navigate(option.to);
    setOpen(false);
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
      >
        <span className="flex items-center gap-2">
          <CurrentIcon size={16} className="text-slate-500" />
          {current.label}
        </span>
        <ChevronDown size={16} className={`text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 z-20 mt-2 w-full min-w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
        >
          {options.map((option) => {
            const active = option.value === role;
            const OptionIcon = option.Icon;
            return (
              <li key={option.value} role="option" aria-selected={active}>
                <button
                  type="button"
                  onClick={() => select(option)}
                  className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-sm transition-colors ${
                    active ? "bg-sky-50 font-medium text-slate-900" : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <OptionIcon size={16} className={active ? "text-sky-600" : "text-slate-400"} />
                    {option.label}
                  </span>
                  {active && <Check size={15} className="text-sky-600" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
