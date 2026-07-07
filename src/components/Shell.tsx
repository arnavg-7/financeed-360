import type { ReactNode } from "react";
import Sidebar from "./Sidebar";

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#eef1f5] p-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-[1600px] gap-6">
        <Sidebar />
        <div className="flex flex-1 flex-col gap-6">{children}</div>
      </div>
    </div>
  );
}
