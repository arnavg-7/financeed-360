import type { AssessmentQuestion } from "./courses";

export interface StandaloneAssessment {
  id: string;
  title: string;
  category: string;
  duration: string;
  price: number | null;
  image: string;
  questions: AssessmentQuestion[];
}

export const assessmentCategories = ["Wealth Management", "Risk Management", "Capital Markets"];
export const assessmentDurations = ["1 hour", "1 hour 10 minutes"];

export const standaloneAssessments: StandaloneAssessment[] = [
  {
    id: "wealth-management-cert",
    title: "Certified Wealth Management Professional",
    category: "Wealth Management",
    duration: "1 hour",
    price: null,
    image:
      "https://images.unsplash.com/photo-1579532537598-459ecdaf39cc?auto=format&fit=crop&w=1000&q=60",
    questions: [
      {
        question: "What is the primary objective of wealth management?",
        options: [
          "Maximizing short-term trading gains",
          "Growing and preserving a client's wealth over time",
          "Avoiding all forms of taxation",
          "Selling as many financial products as possible",
        ],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "What does asset allocation refer to?",
        options: [
          "Choosing a single stock to invest in",
          "Dividing investments among different asset classes",
          "Filing taxes on investment income",
          "Closing a brokerage account",
        ],
        correctIndex: 1,
        outcomeIds: ["portfolio-management"],
      },
      {
        question: "Which factor most influences a client's investment risk tolerance?",
        options: ["Favorite color", "Time horizon and financial goals", "Social media activity", "Zip code"],
        correctIndex: 1,
        outcomeIds: ["risk-assessment"],
      },
      {
        question: "What is estate planning primarily concerned with?",
        options: [
          "Managing distribution of assets after death",
          "Buying real estate for rental income",
          "Day trading strategies",
          "Filing quarterly taxes",
        ],
        correctIndex: 0,
        outcomeIds: ["retirement-planning"],
      },
      {
        question: "Which of these is a common wealth management fee structure?",
        options: [
          "Assets under management (AUM) fee",
          "Per-word writing fee",
          "Software subscription fee",
          "Utility bill fee",
        ],
        correctIndex: 0,
        outcomeIds: ["client-advisory"],
      },
    ],
  },
  {
    id: "risk-management-cert",
    title: "Risk Management & Insurance Certification",
    category: "Risk Management",
    duration: "1 hour",
    price: 699,
    image:
      "https://images.unsplash.com/photo-1450101499163-c8848c66ca85?auto=format&fit=crop&w=1000&q=60",
    questions: [
      {
        question: "What is the main purpose of risk management in finance?",
        options: [
          "To eliminate all risk entirely",
          "To identify, assess, and mitigate potential financial risks",
          "To maximize speculative trading",
          "To avoid buying insurance",
        ],
        correctIndex: 1,
        outcomeIds: ["risk-assessment"],
      },
      {
        question: "What does an insurance premium represent?",
        options: [
          "The payout received after a claim",
          "The amount paid periodically for coverage",
          "The total value of an insured asset",
          "A tax on financial transactions",
        ],
        correctIndex: 1,
        outcomeIds: ["risk-assessment"],
      },
      {
        question: "Which type of risk affects the entire market rather than a single asset?",
        options: ["Systematic risk", "Unsystematic risk", "Credit risk", "Liquidity risk"],
        correctIndex: 0,
        outcomeIds: ["risk-assessment"],
      },
      {
        question: "What is diversification used to manage?",
        options: ["Interest rates", "Unsystematic risk", "Inflation only", "Currency exchange rates"],
        correctIndex: 1,
        outcomeIds: ["portfolio-management"],
      },
      {
        question: "What does 'underwriting' refer to in insurance?",
        options: [
          "Evaluating and pricing the risk of an applicant",
          "Paying out a claim",
          "Cancelling a policy",
          "Marketing a policy",
        ],
        correctIndex: 0,
        outcomeIds: ["risk-assessment"],
      },
    ],
  },
  {
    id: "equity-research-cert",
    title: "Advanced Equity Research Certification",
    category: "Capital Markets",
    duration: "1 hour 10 minutes",
    price: 699,
    image:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1000&q=60",
    questions: [
      {
        question: "What is the primary goal of equity research?",
        options: [
          "To predict lottery outcomes",
          "To analyze and value companies for investment decisions",
          "To design company logos",
          "To manage payroll systems",
        ],
        correctIndex: 1,
        outcomeIds: ["investment-strategy"],
      },
      {
        question: "Which valuation metric compares a company's price to its earnings?",
        options: ["P/E ratio", "Current ratio", "Debt-to-equity ratio", "Inventory turnover"],
        correctIndex: 0,
        outcomeIds: ["valuation"],
      },
      {
        question: "What does a 'buy' rating from an equity analyst suggest?",
        options: [
          "The stock is expected to underperform",
          "The stock is expected to outperform the market",
          "The company is being delisted",
          "The company has no analyst coverage",
        ],
        correctIndex: 1,
        outcomeIds: ["investment-strategy"],
      },
      {
        question: "Which financial statement shows a company's revenue and expenses?",
        options: ["Balance sheet", "Income statement", "Cash flow statement", "Statement of equity"],
        correctIndex: 1,
        outcomeIds: ["financial-statement-analysis"],
      },
      {
        question: "What is a 'comparable company analysis' used for?",
        options: [
          "Valuing a company based on similar peers",
          "Filing corporate taxes",
          "Auditing financial statements",
          "Setting employee salaries",
        ],
        correctIndex: 0,
        outcomeIds: ["valuation"],
      },
    ],
  },
];

export function getStandaloneAssessmentById(id: string) {
  return standaloneAssessments.find((assessment) => assessment.id === id);
}
