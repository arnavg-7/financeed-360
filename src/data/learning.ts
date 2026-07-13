import type { LearningItemState } from "../lib/learningItemStyles";
import type { GradingPolicy } from "./gradingPolicy";
import type { AssessmentQuestion } from "./courses";

export type LessonType = "video" | "reading" | "interactive" | "live";

/**
 * An attached media/document resource. No backend exists, so an uploaded file retains only its
 * name; a `url` is present when the resource is an external/streaming link instead of an upload.
 */
export interface LessonResource {
  name: string;
  kind: LessonType;
  /** External/streaming link (e.g. a video URL) — set when the resource is a link, not an upload. */
  url?: string;
}

/**
 * A file a learner attaches to a submission. There is no backend, so `url` is an in-session
 * object URL (created via `URL.createObjectURL`) used purely for previewing the file while the
 * page is open — it is absent on seeded/mock submissions, which fall back to a name-only chip.
 */
export interface SubmissionFile {
  name: string;
  /** Uppercased extension label, e.g. "PDF", "PNG", "MP4". */
  kind: string;
  /** In-session object URL for live preview; absent for seeded/mock submissions. */
  url?: string;
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  duration: string;
  summary: string;
  outcomeIds: string[];
  resource?: LessonResource;
}

export interface Module {
  id: string;
  title: string;
  duration: string;
  lessons: Lesson[];
}

export type AssignmentType = "individual" | "group" | "coding";

/**
 * How a learner submits an assessment. This is the unified assessment discriminator —
 * every in-course assessment (formerly "assignment") declares one. `coding` mirrors the
 * legacy `AssignmentType: "coding"`; `mcq` carries its own auto-scored question bank.
 */
export type SubmissionFormat =
  | "mcq"
  | "written"
  | "file_upload"
  | "image"
  | "video"
  | "audio"
  | "coding"
  | "case_study"
  | "presentation"
  | "external_link";

/** The evaluation method communicated to learners and used to pick grading signals. */
export type EvaluationMethod = "auto" | "manual" | "ai_assisted" | "rubric";

export interface RubricLevel {
  label: string;
  points: number;
  descriptor: string;
}

export interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  maxPoints: number;
  levels: RubricLevel[];
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  type: AssignmentType;
  releaseAfterModuleId: string | null;
  outcomeIds: string[];
  rubric: RubricCriterion[];
  groupSize?: number;
  gradingPolicy?: GradingPolicy;
  /** Present for trainer-authored assignments (vs. the original seeded set). */
  authored?: boolean;
  /** How the learner submits. Defaults to "written" when absent (legacy seeded assignments). */
  submissionFormat?: SubmissionFormat;
  /** Auto-scored question bank — only when submissionFormat === "mcq". */
  questions?: AssessmentQuestion[];
  /** Display hint of accepted file kinds for upload formats, e.g. ["PDF","DOCX","ZIP"]. */
  allowedFileKinds?: string[];
  /** Communicated evaluation method. Derived from format when absent (see lib/submissionFormat). */
  evaluationMethod?: EvaluationMethod;
}

export interface LearningPlan {
  courseId: string;
  modules: Module[];
  assignments: Assignment[];
  finalAssessmentReleaseAfterModuleId: string;
  /** Self-paced courses drop sequential lesson/module locks — everything is available at once. */
  selfPaced?: boolean;
}

export interface Teammate {
  id: string;
  name: string;
  avatarColor: string;
}

export const mockTeammates: Teammate[] = [
  { id: "t1", name: "Priya Nair", avatarColor: "bg-rose-400" },
  { id: "t2", name: "Marcus Lee", avatarColor: "bg-sky-400" },
  { id: "t3", name: "Elena Ruiz", avatarColor: "bg-amber-400" },
];

function buildLevels(maxPoints: number, criterionName: string): RubricLevel[] {
  return [
    {
      label: "Exemplary",
      points: maxPoints,
      descriptor: `Demonstrates outstanding command of ${criterionName}, exceeding expectations.`,
    },
    {
      label: "Proficient",
      points: Math.round(maxPoints * 0.75),
      descriptor: `Shows solid understanding of ${criterionName} with only minor gaps.`,
    },
    {
      label: "Developing",
      points: Math.round(maxPoints * 0.5),
      descriptor: `Shows partial understanding of ${criterionName}; needs improvement.`,
    },
    {
      label: "Insufficient",
      points: Math.round(maxPoints * 0.25),
      descriptor: `Does not adequately address ${criterionName}.`,
    },
  ];
}

function criterion(id: string, name: string, description: string, maxPoints: number): RubricCriterion {
  return { id, name, description, maxPoints, levels: buildLevels(maxPoints, name) };
}

/** Public factory for building a 4-level rubric criterion (used by the trainer's rubric builder). */
export function makeRubricCriterion(
  id: string,
  name: string,
  description: string,
  maxPoints: number
): RubricCriterion {
  return criterion(id, name, description, maxPoints);
}

export const learningPlans: LearningPlan[] = [
  {
    courseId: "cfp-essentials",
    modules: [
      {
        id: "cfp-essentials-m1",
        title: "Level 1 - Introduction to Financial Planning Fundamentals",
        duration: "02h 30m",
        lessons: [
          { id: "cfp-essentials-m1-l1", title: "What Financial Planning Really Means", type: "video", duration: "20m", summary: "Understand the scope of financial planning and how it aligns money decisions with life goals.", outcomeIds: ["financial-planning"] },
          { id: "cfp-essentials-m1-l2", title: "The Financial Planning Process", type: "reading", duration: "25m", summary: "Walk through the six-step process planners use to gather data and build a plan.", outcomeIds: ["financial-planning"] },
          { id: "cfp-essentials-m1-l3", title: "Assessing a Client's Risk Profile", type: "interactive", duration: "30m", summary: "Practice identifying a client's risk tolerance and capacity through guided scenarios.", outcomeIds: ["risk-assessment", "financial-planning"] },
        ],
      },
      {
        id: "cfp-essentials-m2",
        title: "Level 2 - Intermediate Financial Analysis and Risk Management",
        duration: "02h 00m",
        lessons: [
          { id: "cfp-essentials-m2-l1", title: "Analyzing Personal Financial Statements", type: "reading", duration: "25m", summary: "Learn to read a client's net worth and cash flow statements to spot planning opportunities.", outcomeIds: ["financial-statement-analysis"] },
          { id: "cfp-essentials-m2-l2", title: "Core Risk Management Techniques", type: "video", duration: "25m", summary: "Explore how planners identify, avoid, transfer, and retain financial risk.", outcomeIds: ["risk-assessment"] },
          { id: "cfp-essentials-m2-l3", title: "Insurance as a Planning Tool", type: "reading", duration: "20m", summary: "See how life, health, and disability insurance fit into a complete financial plan.", outcomeIds: ["risk-assessment"] },
        ],
      },
      {
        id: "cfp-essentials-m3",
        title: "Level 3 - Mastering Financial Strategies and Advanced Planning Techniques",
        duration: "01h 00m",
        lessons: [
          { id: "cfp-essentials-m3-l1", title: "Retirement Planning Strategies", type: "video", duration: "20m", summary: "Compare retirement vehicles and withdrawal strategies for long-term security.", outcomeIds: ["retirement-planning"] },
          { id: "cfp-essentials-m3-l2", title: "Tax-Efficient Planning Basics", type: "reading", duration: "20m", summary: "Understand how tax considerations shape investment and withdrawal decisions.", outcomeIds: ["tax-planning"] },
        ],
      },
    ],
    assignments: [
      {
        id: "cfp-essentials-a1",
        title: "Build a Sample Financial Plan",
        description: "Create a one-page financial plan for a fictional client, covering their goals, risk profile, and key recommendations.",
        type: "individual",
        releaseAfterModuleId: "cfp-essentials-m1",
        outcomeIds: ["financial-planning", "risk-assessment"],
        rubric: [
          criterion("goal-alignment", "Goal Alignment", "Recommendations clearly connect to the client's stated goals.", 25),
          criterion("risk-analysis", "Risk Analysis", "Risk tolerance and capacity are assessed and addressed.", 25),
          criterion("presentation", "Clarity & Presentation", "The plan is clear, organized, and easy for a client to follow.", 20),
        ],
      },
      {
        id: "cfp-essentials-a2",
        title: "Client Case Study: Family Financial Roadmap",
        description: "As a team, build a multi-year financial roadmap for a family case study, balancing retirement, tax, and protection needs.",
        type: "group",
        groupSize: 3,
        releaseAfterModuleId: "cfp-essentials-m2",
        outcomeIds: ["financial-planning", "retirement-planning", "tax-planning"],
        rubric: [
          criterion("comprehensiveness", "Comprehensiveness", "The roadmap addresses retirement, tax, and protection needs.", 30),
          criterion("collaboration", "Collaboration & Roles", "Team members contributed clearly defined, balanced work.", 20),
          criterion("recommendations", "Recommendation Quality", "Recommendations are realistic and well justified.", 25),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "cfp-essentials-m3",
  },

  {
    courseId: "stock-market",
    modules: [
      {
        id: "stock-market-m1",
        title: "Level 1 - Introduction to Stock Markets",
        duration: "01h 45m",
        lessons: [
          { id: "stock-market-m1-l1", title: "How Stock Exchanges Operate", type: "video", duration: "20m", summary: "See how shares are listed, traded, and priced on an exchange.", outcomeIds: ["investment-strategy"] },
          { id: "stock-market-m1-l2", title: "Reading Ticker Data & Order Types", type: "reading", duration: "25m", summary: "Learn to interpret quotes and place market, limit, and stop orders.", outcomeIds: ["quantitative-analysis"] },
          { id: "stock-market-m1-l3", title: "Market Participants & Indices", type: "reading", duration: "20m", summary: "Understand who trades in markets and how indices track performance.", outcomeIds: ["investment-strategy"] },
        ],
      },
      {
        id: "stock-market-m2",
        title: "Level 2 - Technical and Fundamental Analysis",
        duration: "02h 15m",
        lessons: [
          { id: "stock-market-m2-l1", title: "Fundamental Analysis Basics", type: "video", duration: "30m", summary: "Evaluate a company's financial health before investing in its stock.", outcomeIds: ["financial-statement-analysis"] },
          { id: "stock-market-m2-l2", title: "Technical Chart Patterns", type: "interactive", duration: "30m", summary: "Practice spotting common chart patterns used by technical traders.", outcomeIds: ["quantitative-analysis"] },
          { id: "stock-market-m2-l3", title: "Valuing a Stock", type: "reading", duration: "25m", summary: "Apply simple valuation ratios to judge whether a stock is fairly priced.", outcomeIds: ["valuation"] },
        ],
      },
      {
        id: "stock-market-m3",
        title: "Level 3 - Building and Managing a Portfolio",
        duration: "01h 30m",
        lessons: [
          { id: "stock-market-m3-l1", title: "Diversification Principles", type: "video", duration: "20m", summary: "Reduce risk by spreading investments across sectors and asset types.", outcomeIds: ["portfolio-management", "risk-assessment"] },
          { id: "stock-market-m3-l2", title: "Rebalancing a Portfolio", type: "reading", duration: "20m", summary: "Learn when and how to rebalance holdings back to target allocations.", outcomeIds: ["portfolio-management"] },
        ],
      },
    ],
    assignments: [
      {
        id: "stock-market-a1",
        title: "Build a Model Stock Portfolio",
        description: "Select 5 stocks for a model portfolio and justify each choice using fundamentals.",
        type: "individual",
        releaseAfterModuleId: "stock-market-m1",
        outcomeIds: ["investment-strategy", "portfolio-management"],
        rubric: [
          criterion("selection-rationale", "Stock Selection Rationale", "Each stock choice is backed by sound reasoning.", 25),
          criterion("diversification", "Diversification", "The portfolio spreads risk across sectors.", 25),
          criterion("risk-awareness", "Risk Awareness", "The submission reflects awareness of portfolio risk.", 20),
        ],
      },
      {
        id: "stock-market-a2",
        title: "Sector Investment Pitch (Video)",
        description: "As a team, research a market sector and record a short video pitch of your investment thesis with valuation support.",
        type: "group",
        submissionFormat: "video",
        groupSize: 3,
        releaseAfterModuleId: "stock-market-m2",
        outcomeIds: ["investment-strategy", "valuation", "quantitative-analysis"],
        rubric: [
          criterion("market-research", "Market Research", "The sector analysis is thorough and well-sourced.", 25),
          criterion("valuation-reasoning", "Valuation Reasoning", "Valuation methods are applied correctly.", 25),
          criterion("team-presentation", "Team Presentation", "The pitch is clear and reflects shared team effort.", 20),
        ],
      },
      {
        id: "stock-market-a3",
        title: "Portfolio Return Calculator",
        description: "Write a function that computes the annualized return of a portfolio from a list of positions. Automated tests run on submit.",
        type: "coding",
        submissionFormat: "coding",
        releaseAfterModuleId: "stock-market-m3",
        outcomeIds: ["quantitative-analysis", "portfolio-management"],
        rubric: [
          criterion("correctness", "Correctness", "The function returns correct results across test cases.", 30),
          criterion("code-quality", "Code Quality", "The code is readable and well-structured.", 20),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "stock-market-m3",
  },

  {
    courseId: "personal-finance",
    modules: [
      {
        id: "personal-finance-m1",
        title: "Level 1 - Budgeting Basics",
        duration: "01h 30m",
        lessons: [
          { id: "personal-finance-m1-l1", title: "Creating a Realistic Budget", type: "video", duration: "20m", summary: "Build a budget that reflects real income and spending patterns.", outcomeIds: ["financial-planning"] },
          { id: "personal-finance-m1-l2", title: "Tracking Income & Expenses", type: "interactive", duration: "25m", summary: "Practice categorizing expenses to see where money actually goes.", outcomeIds: ["financial-planning"] },
        ],
      },
      {
        id: "personal-finance-m2",
        title: "Level 2 - Debt and Savings Strategies",
        duration: "01h 45m",
        lessons: [
          { id: "personal-finance-m2-l1", title: "Debt Payoff Strategies", type: "video", duration: "20m", summary: "Compare the snowball and avalanche methods for paying down debt.", outcomeIds: ["financial-planning"] },
          { id: "personal-finance-m2-l2", title: "Building an Emergency Fund", type: "reading", duration: "20m", summary: "Learn how much to save and where to keep an emergency fund.", outcomeIds: ["financial-planning"] },
          { id: "personal-finance-m2-l3", title: "Automating Your Savings", type: "reading", duration: "20m", summary: "Set up automatic transfers so saving happens without willpower.", outcomeIds: ["financial-planning"] },
        ],
      },
      {
        id: "personal-finance-m3",
        title: "Level 3 - Long-Term Financial Planning",
        duration: "01h 15m",
        lessons: [
          { id: "personal-finance-m3-l1", title: "Setting Long-Term Financial Goals", type: "video", duration: "20m", summary: "Translate life goals into concrete, measurable savings targets.", outcomeIds: ["retirement-planning"] },
          { id: "personal-finance-m3-l2", title: "Planning for Major Life Expenses", type: "reading", duration: "20m", summary: "Prepare financially for large expenses like a home or education.", outcomeIds: ["tax-planning"] },
        ],
      },
    ],
    assignments: [
      {
        id: "personal-finance-a1",
        title: "Personal Budget Blueprint",
        description: "Build a full monthly budget for a sample household, including savings targets.",
        type: "individual",
        releaseAfterModuleId: "personal-finance-m1",
        outcomeIds: ["financial-planning"],
        rubric: [
          criterion("budget-accuracy", "Accuracy of Budget", "Numbers are realistic and correctly categorized.", 25),
          criterion("goal-setting", "Realistic Goal Setting", "Savings goals are achievable given the budget.", 20),
          criterion("presentation", "Presentation", "The budget is clearly laid out.", 15),
        ],
      },
      {
        id: "personal-finance-a2",
        title: "Household Financial Plan Workshop",
        description: "As a team, design a financial plan for a household balancing debt payoff, savings, and long-term goals.",
        type: "group",
        groupSize: 3,
        releaseAfterModuleId: "personal-finance-m2",
        outcomeIds: ["financial-planning", "retirement-planning"],
        rubric: [
          criterion("depth", "Depth of Plan", "The plan addresses debt, savings, and long-term goals.", 25),
          criterion("collaboration", "Team Collaboration", "Work is evenly distributed and well-coordinated.", 20),
          criterion("practicality", "Practicality", "Recommendations are realistic for the household.", 20),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "personal-finance-m3",
    selfPaced: true,
  },

  {
    courseId: "mutual-funds",
    modules: [
      {
        id: "mutual-funds-m1",
        title: "Level 1 - Introduction to Mutual Funds",
        duration: "01h 15m",
        lessons: [
          { id: "mutual-funds-m1-l1", title: "Types of Mutual Funds", type: "video", duration: "20m", summary: "Compare equity, debt, and hybrid mutual fund categories.", outcomeIds: ["investment-strategy"] },
          { id: "mutual-funds-m1-l2", title: "Understanding NAV & Expense Ratios", type: "reading", duration: "20m", summary: "Learn how fund pricing and fees affect long-term returns.", outcomeIds: ["quantitative-analysis"] },
        ],
      },
      {
        id: "mutual-funds-m2",
        title: "Level 2 - Understanding SIPs",
        duration: "01h 30m",
        lessons: [
          { id: "mutual-funds-m2-l1", title: "How SIPs Build Wealth", type: "video", duration: "20m", summary: "See how disciplined, regular investing compounds over time.", outcomeIds: ["investment-strategy"] },
          { id: "mutual-funds-m2-l2", title: "Dollar Cost Averaging Explained", type: "reading", duration: "20m", summary: "Understand why investing a fixed amount regularly smooths market timing risk.", outcomeIds: ["quantitative-analysis"] },
          { id: "mutual-funds-m2-l3", title: "SIP vs Lump Sum", type: "interactive", duration: "20m", summary: "Compare outcomes of SIP and lump-sum investing across market scenarios.", outcomeIds: ["investment-strategy"] },
        ],
      },
      {
        id: "mutual-funds-m3",
        title: "Level 3 - Fund Selection and Evaluation",
        duration: "01h 00m",
        lessons: [
          { id: "mutual-funds-m3-l1", title: "Evaluating Fund Performance", type: "reading", duration: "20m", summary: "Use benchmarks and risk-adjusted returns to judge a fund's track record.", outcomeIds: ["portfolio-management"] },
          { id: "mutual-funds-m3-l2", title: "Choosing Funds for Your Goals", type: "video", duration: "20m", summary: "Match fund categories to time horizon and risk appetite.", outcomeIds: ["portfolio-management"] },
        ],
      },
    ],
    assignments: [
      {
        id: "mutual-funds-a1",
        title: "SIP Investment Plan",
        description: "Design a monthly SIP plan for a sample investor's 10-year goal.",
        type: "individual",
        releaseAfterModuleId: "mutual-funds-m1",
        outcomeIds: ["investment-strategy", "quantitative-analysis"],
        rubric: [
          criterion("goal-fit", "Goal Fit", "The plan matches the investor's timeline and goal.", 25),
          criterion("fund-logic", "Fund Selection Logic", "Fund choices are reasonably justified.", 20),
          criterion("clarity", "Clarity", "The plan is easy to follow.", 15),
        ],
      },
      {
        id: "mutual-funds-a2",
        title: "Fund Comparison Report",
        description: "As a team, compare three mutual funds across performance, cost, and risk.",
        type: "group",
        groupSize: 3,
        releaseAfterModuleId: "mutual-funds-m2",
        outcomeIds: ["portfolio-management", "quantitative-analysis"],
        rubric: [
          criterion("comparative-analysis", "Comparative Analysis", "Funds are compared on consistent, relevant metrics.", 25),
          criterion("data-accuracy", "Data Accuracy", "Figures used are accurate and well sourced.", 20),
          criterion("coordination", "Team Coordination", "The report reflects coordinated team effort.", 15),
        ],
      },
      {
        id: "mutual-funds-a3",
        title: "SIP Concepts Quiz",
        description: "A short auto-graded quiz checking your grasp of SIP and mutual fund fundamentals.",
        type: "individual",
        submissionFormat: "mcq",
        releaseAfterModuleId: "mutual-funds-m1",
        outcomeIds: ["investment-strategy", "quantitative-analysis"],
        rubric: [],
        questions: [
          {
            question: "What does SIP stand for?",
            options: ["Systematic Investment Plan", "Single Investment Product", "Secured Income Payment", "Standard Interest Plan"],
            correctIndex: 0,
            outcomeIds: ["investment-strategy"],
          },
          {
            question: "What is the main benefit of investing a fixed amount regularly?",
            options: ["Guaranteed high returns", "Dollar cost averaging over time", "No market risk at all", "Instant liquidity"],
            correctIndex: 1,
            outcomeIds: ["quantitative-analysis"],
          },
          {
            question: "A mutual fund pools money from many investors to primarily do what?",
            options: ["Lend to a single company", "Invest in a diversified portfolio of securities", "Pay fixed salaries", "Avoid all fees"],
            correctIndex: 1,
            outcomeIds: ["investment-strategy"],
          },
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "mutual-funds-m3",
  },

  {
    courseId: "tax-planning",
    modules: [
      {
        id: "tax-planning-m1",
        title: "Level 1 - Income Tax Basics",
        duration: "02h 00m",
        lessons: [
          { id: "tax-planning-m1-l1", title: "How Income Tax Works", type: "video", duration: "25m", summary: "Understand how taxable income and tax liability are calculated.", outcomeIds: ["tax-planning"] },
          { id: "tax-planning-m1-l2", title: "Tax Slabs & Filing Basics", type: "reading", duration: "25m", summary: "Learn how tax slabs apply and what filing requires.", outcomeIds: ["tax-planning"] },
          { id: "tax-planning-m1-l3", title: "Common Tax Terminology", type: "reading", duration: "20m", summary: "Get comfortable with the terms used throughout tax filing.", outcomeIds: ["regulatory-compliance"] },
        ],
      },
      {
        id: "tax-planning-m2",
        title: "Level 2 - Deductions and Exemptions",
        duration: "01h 45m",
        lessons: [
          { id: "tax-planning-m2-l1", title: "Popular Deductions Explained", type: "video", duration: "25m", summary: "Review the most commonly used deductions available to individuals.", outcomeIds: ["tax-planning"] },
          { id: "tax-planning-m2-l2", title: "Exemptions for Salaried Individuals", type: "reading", duration: "20m", summary: "Understand exemptions available specifically to salaried taxpayers.", outcomeIds: ["tax-planning"] },
        ],
      },
      {
        id: "tax-planning-m3",
        title: "Level 3 - Filing and Compliance",
        duration: "01h 15m",
        lessons: [
          { id: "tax-planning-m3-l1", title: "Filing Your Tax Return", type: "interactive", duration: "25m", summary: "Walk through a simulated tax filing step by step.", outcomeIds: ["regulatory-compliance"] },
          { id: "tax-planning-m3-l2", title: "Avoiding Common Compliance Mistakes", type: "reading", duration: "20m", summary: "Learn the most frequent errors that trigger notices or penalties.", outcomeIds: ["regulatory-compliance"] },
        ],
      },
    ],
    assignments: [
      {
        id: "tax-planning-a1",
        title: "Personal Tax Optimization Plan",
        description: "Identify deductions and exemptions to legally minimize tax for a sample taxpayer.",
        type: "individual",
        releaseAfterModuleId: "tax-planning-m1",
        outcomeIds: ["tax-planning"],
        rubric: [
          criterion("deduction-id", "Deduction Identification", "Relevant deductions are correctly identified.", 25),
          criterion("accuracy", "Accuracy", "Calculations are correct.", 20),
          criterion("clarity", "Clarity", "The plan is easy to follow.", 15),
        ],
      },
      {
        id: "tax-planning-a2",
        title: "Tax Compliance Case Review",
        description: "As a team, review a case study and flag compliance risks with recommended fixes.",
        type: "group",
        groupSize: 3,
        releaseAfterModuleId: "tax-planning-m2",
        outcomeIds: ["regulatory-compliance", "tax-planning"],
        rubric: [
          criterion("compliance-accuracy", "Compliance Accuracy", "Risks identified are accurate and relevant.", 25),
          criterion("analysis-depth", "Analysis Depth", "The review shows thorough analysis.", 20),
          criterion("collaboration", "Collaboration", "Team members contributed evenly.", 15),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "tax-planning-m3",
  },

  {
    courseId: "corporate-finance",
    modules: [
      {
        id: "corporate-finance-m1",
        title: "Level 1 - Capital Budgeting",
        duration: "02h 15m",
        lessons: [
          { id: "corporate-finance-m1-l1", title: "Time Value of Money", type: "video", duration: "25m", summary: "Understand why a dollar today is worth more than a dollar tomorrow.", outcomeIds: ["capital-budgeting"] },
          { id: "corporate-finance-m1-l2", title: "NPV & IRR Techniques", type: "reading", duration: "30m", summary: "Learn the two core techniques for evaluating investment projects.", outcomeIds: ["capital-budgeting"] },
          { id: "corporate-finance-m1-l3", title: "Evaluating Investment Projects", type: "interactive", duration: "25m", summary: "Practice applying NPV and IRR to sample capital projects.", outcomeIds: ["capital-budgeting"] },
        ],
      },
      {
        id: "corporate-finance-m2",
        title: "Level 2 - Capital Structure and Financing",
        duration: "02h 00m",
        lessons: [
          { id: "corporate-finance-m2-l1", title: "Live: Debt vs Equity Financing Clinic", type: "live", duration: "45m", summary: "Join a live instructor-led session comparing the tradeoffs of financing growth with debt versus equity, with real-time Q&A.", outcomeIds: ["capital-budgeting"] },
          { id: "corporate-finance-m2-l2", title: "Cost of Capital", type: "reading", duration: "25m", summary: "Learn how WACC is calculated and why it matters for valuation.", outcomeIds: ["valuation"] },
          { id: "corporate-finance-m2-l3", title: "Live: WACC Workshop", type: "live", duration: "40m", summary: "A hands-on live workshop building a weighted average cost of capital for a sample firm.", outcomeIds: ["valuation"] },
        ],
      },
      {
        id: "corporate-finance-m3",
        title: "Level 3 - Valuation Techniques",
        duration: "01h 30m",
        lessons: [
          { id: "corporate-finance-m3-l1", title: "Discounted Cash Flow Valuation", type: "video", duration: "25m", summary: "Build a DCF valuation from projected cash flows.", outcomeIds: ["valuation"] },
          { id: "corporate-finance-m3-l2", title: "Comparable Company Analysis", type: "reading", duration: "20m", summary: "Value a company by benchmarking it against similar peers.", outcomeIds: ["valuation"] },
        ],
      },
    ],
    assignments: [
      {
        id: "corporate-finance-a1",
        title: "Capital Investment Appraisal",
        description: "Appraise a sample capital project using NPV and IRR and recommend go/no-go. Upload your worked spreadsheet or document.",
        type: "individual",
        submissionFormat: "file_upload",
        allowedFileKinds: ["XLSX", "PDF", "DOCX"],
        releaseAfterModuleId: "corporate-finance-m1",
        outcomeIds: ["capital-budgeting"],
        rubric: [
          criterion("npv-accuracy", "NPV/IRR Accuracy", "Calculations are performed correctly.", 25),
          criterion("assumptions", "Assumption Quality", "Assumptions used are reasonable and justified.", 20),
          criterion("presentation", "Presentation", "The appraisal is clearly presented.", 15),
        ],
      },
      {
        id: "corporate-finance-a2",
        title: "Company Valuation Project",
        description: "As a team, value a company using DCF and comparable company analysis, and submit your presentation deck.",
        type: "group",
        submissionFormat: "presentation",
        allowedFileKinds: ["PPTX", "PDF", "KEY"],
        groupSize: 3,
        releaseAfterModuleId: "corporate-finance-m2",
        outcomeIds: ["valuation", "financial-statement-analysis"],
        rubric: [
          criterion("methodology", "Valuation Methodology", "Methods are applied correctly and consistently.", 25),
          criterion("data-use", "Data Use", "Financial data is used accurately.", 20),
          criterion("report-quality", "Team Report Quality", "The final report is polished and cohesive.", 20),
        ],
      },
      {
        id: "corporate-finance-a3",
        title: "Published Valuation Write-up",
        description: "Publish a short valuation write-up (blog post, Google Doc, or portfolio page) and submit the link.",
        type: "individual",
        submissionFormat: "external_link",
        releaseAfterModuleId: "corporate-finance-m3",
        outcomeIds: ["valuation"],
        rubric: [
          criterion("insight", "Analytical Insight", "The write-up shows clear analytical reasoning.", 25),
          criterion("communication", "Communication", "Ideas are communicated clearly for a general audience.", 20),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "corporate-finance-m3",
  },

  {
    courseId: "hand-splinting",
    modules: [
      {
        id: "hand-splinting-m1",
        title: "Level 1 - Hand Anatomy and Biomechanics",
        duration: "02h 00m",
        lessons: [
          { id: "hand-splinting-m1-l1", title: "Bones and Joints of the Hand", type: "video", duration: "25m", summary: "Review the skeletal structure that shapes hand function.", outcomeIds: ["client-advisory"] },
          { id: "hand-splinting-m1-l2", title: "Muscles and Movement Patterns", type: "reading", duration: "25m", summary: "Understand the muscles and tendons that drive hand movement.", outcomeIds: ["client-advisory"] },
        ],
      },
      {
        id: "hand-splinting-m2",
        title: "Level 2 - Splint Design and Material Selection",
        duration: "02h 30m",
        lessons: [
          { id: "hand-splinting-m2-l1", title: "Principles of Splint Design", type: "video", duration: "25m", summary: "Learn the design principles behind effective hand splints.", outcomeIds: ["regulatory-compliance"] },
          { id: "hand-splinting-m2-l2", title: "Choosing the Right Material", type: "reading", duration: "25m", summary: "Compare thermoplastic materials for different splinting needs.", outcomeIds: ["regulatory-compliance"] },
          { id: "hand-splinting-m2-l3", title: "Static vs Dynamic Splints", type: "interactive", duration: "25m", summary: "Practice deciding between static and dynamic splint designs.", outcomeIds: ["regulatory-compliance"] },
        ],
      },
      {
        id: "hand-splinting-m3",
        title: "Level 3 - Fabrication, Fitting, and Patient Training",
        duration: "01h 30m",
        lessons: [
          { id: "hand-splinting-m3-l1", title: "Fabricating a Splint", type: "video", duration: "25m", summary: "Follow the fabrication process from pattern to finished splint.", outcomeIds: ["client-advisory"] },
          { id: "hand-splinting-m3-l2", title: "Fitting and Patient Education", type: "reading", duration: "20m", summary: "Learn how to fit a splint and train patients in its use and care.", outcomeIds: ["client-advisory"] },
        ],
      },
    ],
    assignments: [
      {
        id: "hand-splinting-a1",
        title: "Splint Fabrication Case Report",
        description: "Document the fabrication process for a sample patient case.",
        type: "individual",
        releaseAfterModuleId: "hand-splinting-m1",
        outcomeIds: ["client-advisory"],
        rubric: [
          criterion("technique", "Technique Accuracy", "The fabrication technique described is correct.", 25),
          criterion("safety", "Patient Safety", "Patient safety considerations are addressed.", 20),
          criterion("documentation", "Documentation", "The case report is clearly documented.", 15),
        ],
      },
      {
        id: "hand-splinting-a2",
        title: "Patient Care Simulation",
        description: "As a team, work through a simulated patient case from assessment to splint delivery.",
        type: "group",
        groupSize: 3,
        releaseAfterModuleId: "hand-splinting-m2",
        outcomeIds: ["client-advisory", "regulatory-compliance"],
        rubric: [
          criterion("clinical-reasoning", "Clinical Reasoning", "The team's reasoning through the case is sound.", 25),
          criterion("coordination", "Team Coordination", "Roles and handoffs are well coordinated.", 20),
          criterion("communication", "Communication", "Patient communication is clear and empathetic.", 15),
        ],
      },
    ],
    finalAssessmentReleaseAfterModuleId: "hand-splinting-m3",
  },
];

/**
 * Live registry backing `getLearningPlanByCourseId`. Seeded from `learningPlans`, but
 * `CourseContentContext` keeps it in sync with its React state so trainer-authored edits
 * (new assignments, etc.) are visible to every existing caller — the many pure functions and
 * context methods that look plans up by id — without threading a param through all of them.
 * In-memory only (resets on refresh), consistent with the app's session-only philosophy.
 */
let liveLearningPlans: Record<string, LearningPlan> = Object.fromEntries(
  learningPlans.map((plan) => [plan.courseId, plan])
);

export function getLearningPlanByCourseId(courseId: string) {
  return liveLearningPlans[courseId];
}

export function setLiveLearningPlans(plans: Record<string, LearningPlan>) {
  liveLearningPlans = plans;
}

export function isModuleUnlocked(plan: LearningPlan, moduleId: string, completed: Set<string>): boolean {
  if (plan.selfPaced) return true;
  const idx = plan.modules.findIndex((m) => m.id === moduleId);
  if (idx <= 0) return true;
  const prevModule = plan.modules[idx - 1];
  return prevModule.lessons.every((l) => completed.has(l.id));
}

export function isModuleComplete(module: Module, completed: Set<string>): boolean {
  return module.lessons.every((l) => completed.has(l.id));
}

export function isLessonUnlocked(
  plan: LearningPlan,
  moduleId: string,
  lessonId: string,
  completed: Set<string>
): boolean {
  if (plan.selfPaced) return true;
  if (!isModuleUnlocked(plan, moduleId, completed)) return false;
  const module = plan.modules.find((m) => m.id === moduleId);
  if (!module) return false;
  const idx = module.lessons.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return true;
  return module.lessons.slice(0, idx).every((l) => completed.has(l.id));
}

export function computeLessonState(
  plan: LearningPlan,
  moduleId: string,
  lessonId: string,
  completed: Set<string>
): LearningItemState {
  if (completed.has(lessonId)) return "completed";
  return isLessonUnlocked(plan, moduleId, lessonId, completed) ? "available" : "locked";
}

export function computeModuleState(
  plan: LearningPlan,
  moduleId: string,
  completed: Set<string>
): LearningItemState {
  const module = plan.modules.find((m) => m.id === moduleId);
  if (!module) return "locked";
  if (isModuleComplete(module, completed)) return "completed";
  return isModuleUnlocked(plan, moduleId, completed) ? "available" : "locked";
}

export function isAssignmentUnlocked(
  plan: LearningPlan,
  assignment: Assignment,
  completed: Set<string>
): boolean {
  if (!assignment.releaseAfterModuleId) return true;
  const module = plan.modules.find((m) => m.id === assignment.releaseAfterModuleId);
  if (!module) return true;
  return isModuleComplete(module, completed);
}

export function isFinalAssessmentUnlocked(plan: LearningPlan, completed: Set<string>): boolean {
  const module = plan.modules.find((m) => m.id === plan.finalAssessmentReleaseAfterModuleId);
  if (!module) return false;
  return isModuleComplete(module, completed);
}

export function totalLessonCount(plan: LearningPlan): number {
  return plan.modules.reduce((sum, m) => sum + m.lessons.length, 0);
}

export function completedLessonCount(plan: LearningPlan, completed: Set<string>): number {
  return plan.modules.reduce((sum, m) => sum + m.lessons.filter((l) => completed.has(l.id)).length, 0);
}

export function courseProgressPercent(plan: LearningPlan, completed: Set<string>): number {
  const total = totalLessonCount(plan);
  if (total === 0) return 0;
  return Math.round((completedLessonCount(plan, completed) / total) * 100);
}
