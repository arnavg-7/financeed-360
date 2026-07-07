import { ArrowRight } from "lucide-react";

export default function HeroBanner() {
  return (
    <div className="relative rounded-2xl bg-gradient-to-r from-[#12294f] via-[#1c3f74] to-[#3f6ea8] px-10 py-9">
      {/* Clipping isolated to this layer only — keeping overflow-hidden off the auto-height
          content box avoids a browser auto-height collapse bug that overflow-hidden triggers
          when its only in-flow child is a responsive (breakpoint-switching) flex row. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -right-10 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="absolute -right-24 bottom-[-60px] h-56 w-56 rounded-full bg-white/10" />
      </div>
      <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-xl">
          <h1 className="text-2xl font-semibold text-white">
            Start Your Journey Toward Expertise
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-slate-200">
            Join a program that blends academic excellence with hands-on learning to
            advance your career.
          </p>
        </div>
        <button className="flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-slate-900 hover:bg-slate-100">
          Explore Courses
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
