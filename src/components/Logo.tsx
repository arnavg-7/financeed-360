export default function Logo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <span className="text-2xl font-semibold tracking-tight text-slate-800">
        finance<span className="font-extrabold">ED</span>
      </span>
      <span className="relative flex h-7 w-7 items-center justify-center rounded-full border-2 border-emerald-500">
        <span className="text-[9px] font-bold leading-none text-slate-800">360</span>
      </span>
    </div>
  );
}
