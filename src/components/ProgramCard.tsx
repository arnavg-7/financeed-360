import { Link } from "react-router-dom";
import { Layers, ArrowRight } from "lucide-react";
import type { Program } from "../data/programs";

export default function ProgramCard({ program }: { program: Program }) {
  return (
    <Link
      to={`/programs/${program.id}`}
      className="flex flex-1 flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white"
    >
      <div className="relative h-40 w-full">
        <img src={program.image} alt={program.title} className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
          <Layers size={12} />
          {program.courseIds.length} Courses
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[17px] font-semibold text-slate-900">{program.title}</h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-500">{program.description}</p>
        <span className="mt-4 flex items-center gap-1.5 text-sm font-medium text-sky-600">
          View Program
          <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}
