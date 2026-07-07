import { useEffect, useState, type ReactNode } from "react";

interface StatusModalProps {
  icon: ReactNode;
  title: string;
  subtitle: string;
  redirectLabel: string;
  seconds?: number;
  onComplete: () => void;
}

export default function StatusModal({
  icon,
  title,
  subtitle,
  redirectLabel,
  seconds = 5,
  onComplete,
}: StatusModalProps) {
  const [countdown, setCountdown] = useState(seconds);

  useEffect(() => {
    if (countdown === 0) {
      onComplete();
      return;
    }
    const timer = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, onComplete]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-3 rounded-2xl bg-white px-8 py-12 text-center shadow-xl">
        {icon}
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <p className="max-w-xs text-sm text-slate-500">{subtitle}</p>
        <p className="mt-4 text-sm text-slate-400">
          {redirectLabel} <span className="font-semibold text-sky-600">{countdown} Seconds</span>
        </p>
      </div>
    </div>
  );
}
