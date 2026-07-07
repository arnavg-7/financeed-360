export interface Program {
  id: string;
  title: string;
  description: string;
  image: string;
  courseIds: string[];
}

export const programs: Program[] = [
  {
    id: "certified-financial-planner-pathway",
    title: "Certified Financial Planner Pathway",
    description:
      "A guided sequence from personal budgeting through tax strategy to full financial planning mastery.",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=60",
    courseIds: ["personal-finance", "tax-planning", "cfp-essentials"],
  },
  {
    id: "investment-management-professional",
    title: "Investment Management Professional",
    description:
      "Build investing expertise step by step, from mutual funds through equities to corporate finance.",
    image:
      "https://images.unsplash.com/photo-1508385082359-f38ae991e8f2?auto=format&fit=crop&w=1000&q=60",
    courseIds: ["mutual-funds", "stock-market", "corporate-finance"],
  },
];

/** Live registry mirroring `learning.ts`'s pattern, so Admin-authored programs are visible to pure consumers. */
let livePrograms: Record<string, Program> = Object.fromEntries(programs.map((p) => [p.id, p]));

/** Live-registry-backed: reflects Admin-authored programs, not just the static seed. */
export function getProgramById(id: string): Program | undefined {
  return livePrograms[id];
}

export function getLivePrograms(): Program[] {
  return Object.values(livePrograms);
}

export function setLivePrograms(next: Record<string, Program>) {
  livePrograms = next;
}
