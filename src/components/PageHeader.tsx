import { Link } from "react-router-dom";
import RoleToggle from "./RoleToggle";

export interface Crumb {
  label: string;
  to?: string;
}

interface PageHeaderProps {
  title: string;
  breadcrumbs?: Crumb[];
  welcome?: boolean;
}

export default function PageHeader({ title, breadcrumbs, welcome }: PageHeaderProps) {
  return (
    <div className="flex gap-6">
      <div className="flex flex-1 flex-col justify-center rounded-2xl bg-white px-8 py-6">
        {welcome ? (
          <p className="text-xl text-slate-500">
            👋 Welcome back, <span className="font-semibold text-slate-900">{title}</span>
          </p>
        ) : (
          <>
            <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
            {breadcrumbs && (
              <div className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
                {breadcrumbs.map((crumb, idx) => (
                  <span key={crumb.label} className="flex items-center gap-1.5">
                    {idx > 0 && <span>&gt;</span>}
                    {crumb.to ? (
                      <Link to={crumb.to} className="font-medium text-sky-600 hover:underline">
                        {crumb.label}
                      </Link>
                    ) : (
                      <span>{crumb.label}</span>
                    )}
                  </span>
                ))}
              </div>
            )}
          </>
        )}
      </div>
      <div className="flex w-80 items-center justify-center rounded-2xl bg-white px-6 py-6">
        <RoleToggle className="w-full" />
      </div>
    </div>
  );
}
