export interface LearningOutcome {
  id: string;
  label: string;
  description: string;
  category: string;
}

export const outcomes: LearningOutcome[] = [
  {
    id: "financial-statement-analysis",
    label: "Financial Statement Analysis",
    description: "Reading and interpreting balance sheets, income statements, and cash flow statements.",
    category: "Analysis & Valuation",
  },
  {
    id: "valuation",
    label: "Company & Asset Valuation",
    description: "Applying valuation methods such as DCF and comparable company analysis.",
    category: "Analysis & Valuation",
  },
  {
    id: "quantitative-analysis",
    label: "Quantitative & Data Analysis",
    description: "Using financial data and metrics to support sound decision-making.",
    category: "Analysis & Valuation",
  },
  {
    id: "risk-assessment",
    label: "Risk Assessment & Management",
    description: "Identifying, measuring, and mitigating financial and investment risk.",
    category: "Investment & Markets",
  },
  {
    id: "investment-strategy",
    label: "Investment Strategy",
    description: "Building and evaluating investment strategies aligned with client goals.",
    category: "Investment & Markets",
  },
  {
    id: "portfolio-management",
    label: "Portfolio Management",
    description: "Constructing and rebalancing diversified investment portfolios.",
    category: "Investment & Markets",
  },
  {
    id: "capital-budgeting",
    label: "Capital Budgeting",
    description: "Evaluating long-term investment and financing decisions for organizations.",
    category: "Investment & Markets",
  },
  {
    id: "financial-planning",
    label: "Financial Planning",
    description: "Creating comprehensive plans that align finances with long-term life goals.",
    category: "Planning & Advisory",
  },
  {
    id: "retirement-planning",
    label: "Retirement Planning",
    description: "Designing strategies for long-term income security and retirement readiness.",
    category: "Planning & Advisory",
  },
  {
    id: "tax-planning",
    label: "Tax Planning",
    description: "Applying legal strategies to minimize tax liability and stay compliant.",
    category: "Planning & Advisory",
  },
  {
    id: "client-advisory",
    label: "Client Advisory & Communication",
    description: "Communicating financial concepts and recommendations clearly to clients.",
    category: "Compliance & Ethics",
  },
  {
    id: "regulatory-compliance",
    label: "Regulatory & Ethical Compliance",
    description: "Applying industry regulations and professional ethics in financial practice.",
    category: "Compliance & Ethics",
  },
];

/** Live registry mirroring `learning.ts`'s pattern, so Admin-authored outcomes are visible everywhere. */
let liveOutcomes: Record<string, LearningOutcome> = Object.fromEntries(
  outcomes.map((outcome) => [outcome.id, outcome])
);

export function getOutcomeById(id: string): LearningOutcome | undefined {
  return liveOutcomes[id];
}

export function getLiveOutcomes(): LearningOutcome[] {
  return Object.values(liveOutcomes);
}

export function setLiveOutcomes(next: Record<string, LearningOutcome>) {
  liveOutcomes = next;
}
