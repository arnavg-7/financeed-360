import { NavLink } from "react-router-dom";
import {
  Home,
  BookOpen,
  ListChecks,
  Award,
  TrendingUp,
  MessageSquare,
  LogOut,
  LayoutDashboard,
  Users,
  ClipboardCheck,
  GraduationCap,
  SlidersHorizontal,
  ShieldAlert,
  BarChart3,
  LayoutTemplate,
  type LucideIcon,
} from "lucide-react";
import { useRole, type Role } from "../context/RoleContext";
import { trainer } from "../data/trainer";
import { admin } from "../data/admin";

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  to: string;
}

const learnerNav: NavItem[] = [
  { id: "home", label: "Home", icon: Home, to: "/" },
  { id: "courses", label: "Courses", icon: BookOpen, to: "/courses" },
  { id: "assessments", label: "Assessments", icon: ListChecks, to: "/assessments" },
  { id: "certificates", label: "Certificates", icon: Award, to: "/certificates" },
  { id: "progress", label: "My Progress", icon: TrendingUp, to: "/progress" },
  { id: "support", label: "Service & Support", icon: MessageSquare, to: "/support" },
];

const trainerNav: NavItem[] = [
  { id: "t-dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/trainer" },
  { id: "t-courses", label: "My Courses", icon: BookOpen, to: "/trainer/courses" },
  { id: "t-grading", label: "Grading Queue", icon: ClipboardCheck, to: "/trainer/grading" },
  { id: "t-roster", label: "Learners", icon: Users, to: "/trainer/roster" },
];

const adminNav: NavItem[] = [
  { id: "a-dashboard", label: "Dashboard", icon: LayoutDashboard, to: "/admin" },
  { id: "a-programs", label: "Programs", icon: GraduationCap, to: "/admin/programs" },
  { id: "a-courses", label: "Courses", icon: BookOpen, to: "/admin/courses" },
  { id: "a-outcomes", label: "Outcomes", icon: ListChecks, to: "/admin/outcomes" },
  { id: "a-trainers", label: "Trainers", icon: Users, to: "/admin/trainers" },
  { id: "a-users", label: "Users", icon: Users, to: "/admin/users" },
  { id: "a-policy", label: "Grading Policy", icon: SlidersHorizontal, to: "/admin/grading-policy" },
  { id: "a-rubrics", label: "Rubric Library", icon: LayoutTemplate, to: "/admin/rubrics" },
  { id: "a-integrity", label: "Integrity Cases", icon: ShieldAlert, to: "/admin/integrity" },
  { id: "a-analytics", label: "Analytics", icon: BarChart3, to: "/admin/analytics" },
];

const learnerProfile = {
  name: "Aaron Smith",
  subtitle: "Student",
  avatar:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=60",
};

const navByRole: Record<Role, NavItem[]> = {
  learner: learnerNav,
  trainer: trainerNav,
  admin: adminNav,
};

const ringByRole: Record<Role, string> = {
  learner: "ring-emerald-500",
  trainer: "ring-[#12294f]",
  admin: "ring-amber-500",
};

export default function Sidebar() {
  const { role, setRole } = useRole();

  const navItems = navByRole[role];
  const profile =
    role === "trainer"
      ? { name: trainer.name, subtitle: trainer.title, avatar: trainer.avatar }
      : role === "admin"
        ? { name: admin.name, subtitle: admin.title, avatar: admin.avatar }
        : learnerProfile;

  return (
    <aside className="flex w-64 shrink-0 flex-col rounded-2xl bg-white px-4 py-6">
      <div className="flex flex-col items-center gap-3 pb-4">
        <img
          src={profile.avatar}
          alt={profile.name}
          className={`h-20 w-20 rounded-full object-cover ring-2 ${ringByRole[role]}`}
        />
        <div className="text-center">
          <p className="text-base font-semibold text-slate-800">{profile.name}</p>
          <p className="text-sm text-slate-400">{profile.subtitle}</p>
        </div>
      </div>

      <RoleToggle role={role} setRole={setRole} />

      <nav className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.id}
              to={item.to}
              end={item.to === "/" || item.to === "/trainer" || item.to === "/admin"}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] transition-colors ${
                  isActive
                    ? "bg-sky-50 font-medium text-slate-900"
                    : "text-slate-500 hover:bg-slate-50"
                }`
              }
            >
              <Icon size={20} strokeWidth={1.75} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <button className="flex items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] text-slate-500 hover:bg-slate-50">
        <LogOut size={20} strokeWidth={1.75} />
        Logout
      </button>
    </aside>
  );
}

function RoleToggle({ role, setRole }: { role: Role; setRole: (r: Role) => void }) {
  const options: { value: Role; label: string; to: string }[] = [
    { value: "learner", label: "Learner", to: "/" },
    { value: "trainer", label: "Trainer", to: "/trainer" },
    { value: "admin", label: "Admin", to: "/admin" },
  ];
  return (
    <div className="flex rounded-xl bg-slate-100 p-1">
      {options.map((option) => {
        const active = role === option.value;
        return (
          <NavLink
            key={option.value}
            to={option.to}
            onClick={() => setRole(option.value)}
            className={`flex-1 rounded-lg px-2 py-1.5 text-center text-xs font-medium transition-colors ${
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
