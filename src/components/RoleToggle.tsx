import { NavLink } from "react-router-dom";
import { useRole, type Role } from "../context/RoleContext";

const options: { value: Role; label: string; to: string }[] = [
  { value: "learner", label: "Learner", to: "/" },
  { value: "trainer", label: "Trainer", to: "/trainer" },
  { value: "admin", label: "Admin", to: "/admin" },
];

export default function RoleToggle({ className = "" }: { className?: string }) {
  const { role, setRole } = useRole();

  return (
    <div className={`flex rounded-xl bg-slate-100 p-1 ${className}`}>
      {options.map((option) => {
        const active = role === option.value;
        return (
          <NavLink
            key={option.value}
            to={option.to}
            onClick={() => setRole(option.value)}
            className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-medium transition-colors ${
              active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {option.label}
          </NavLink>
        );
      })}
    </div>
  );
}
