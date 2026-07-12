import type { GradingPolicy } from "./gradingPolicy";

export interface Faq {
  question: string;
  answer: string;
}

export interface AssessmentQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  outcomeIds?: string[];
}

/** How a course is primarily delivered. Drives badges, filters, and the learner experience. */
export type DeliveryFormat =
  | "video"
  | "reading"
  | "live"
  | "self_paced"
  | "interactive"
  | "blended";

export interface CourseDetail {
  id: string;
  category: string;
  image: string;
  credits: number;
  isFree: boolean;
  /** Primary delivery format of the course. */
  deliveryFormat: DeliveryFormat;
  title: string;
  lessons: number;
  mockAssessments: string;
  gradedAssessments: string;
  certification: string;
  price: string;
  contentProvider: string;
  certificateEarned: string;
  duration: string;
  assessmentAvailable: string;
  /** Extra fee to unlock an official certificate on top of free enrollment. */
  certificateFee?: number;
  /**
   * This course's own grading policy, sitting between an assignment's policy and the platform
   * default in the resolution order: assignment.gradingPolicy ?? course.gradingPolicy ??
   * org default. Unset means every assignment in this course falls straight through to the
   * platform default (see `AdminSettingsContext`/`computeFinalScore`).
   */
  gradingPolicy?: GradingPolicy;
  description: string[];
  learningObjectives: string[];
  reasonsToEnroll: string[];
  idealParticipants: string[];
  skills: string[];
  faqs: Faq[];
  assessmentQuestions: AssessmentQuestion[];
}

export const categories = [
  "All",
  "Financial Planning",
  "Investment Management",
  "Personal Finance",
  "Investment",
  "Taxation",
  "Corporate Finance",
  "Health Sciences",
];

export const courses: CourseDetail[] = [
  {
    id: "cfp-essentials",
    category: "Financial Planning",
    image:
      "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1000&q=60",
    credits: 3,
    isFree: false,
    deliveryFormat: "blended",
    title: "Certified Financial Planning Essentials",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "$29",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "60 Hours",
    assessmentAvailable: "Available",
    description: [
      "The Certified Financial Planning Essentials course covers key financial principles, investment strategies, and risk management techniques.",
      "Participants will learn about retirement planning, tax optimization, and estate management to enhance their financial literacy.",
      "Interactive workshops provide hands-on experience in creating personalized financial plans for diverse client needs.",
    ],
    learningObjectives: [
      "Master the fundamentals of financial planning, including investment strategies and risk management techniques.",
      "Learn how to create personalized financial plans tailored to individual client needs.",
      "Gain insights into retirement planning, tax optimization, and estate management.",
      "Participate in interactive workshops for hands-on experience in financial decision-making.",
    ],
    reasonsToEnroll: [
      "Master the essentials of financial planning to enhance your expertise.",
      "Gain insights into investment strategies that can boost your portfolio.",
      "Learn from industry experts with real-world experience in financial advisory.",
      "Develop skills in risk management to safeguard your investments.",
      "Access exclusive resources and tools to streamline your financial planning process.",
      "Position yourself for career growth with a recognized certification in financial planning.",
    ],
    idealParticipants: [
      "Students pursuing degrees in finance or related fields looking to enhance their knowledge of financial planning.",
      "Professionals in banking or investment sectors seeking to transition into financial advisory roles.",
      "Individuals interested in personal finance who want to learn how to manage their own investments effectively.",
      "Recent graduates aiming to gain a competitive edge in the job market with a recognized certification.",
      "Anyone passionate about helping others achieve their financial goals and improve their financial literacy.",
    ],
    skills: [
      "Tools you will master in the Certified Financial Planning Essentials course include:",
      "- Advanced Financial Modeling Software",
      "- Risk Assessment Tools",
      "- Investment Analysis Platforms",
      "- Budgeting and Forecasting Applications",
      "- Client Management Systems",
    ],
    faqs: [
      {
        question: "What is the Certificate Course in Certified Financial Planning Essentials course?",
        answer:
          "The Certificate Course in Certified Financial Planning Essentials is an in-depth program designed to enhance your understanding of financial planning. It covers essential topics such as investment strategies, risk management, and client relationship management, equipping you with the skills needed to excel in the financial advisory field.",
      },
      {
        question: "Is this course beginner-friendly?",
        answer:
          "Yes, the course is designed to accommodate learners at all levels, starting with foundational concepts before progressing to more advanced topics.",
      },
      {
        question: "What will I learn in this course?",
        answer:
          "You will learn financial planning fundamentals, investment analysis, risk management, retirement planning, tax optimization, and estate management.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the primary goal of financial planning?",
        options: [
          "To maximize short-term spending",
          "To align finances with long-term life and money goals",
          "To avoid all forms of investment risk",
          "To eliminate the need for insurance",
        ],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "Which of these is a key component of retirement planning?",
        options: ["Estimating future expenses", "Ignoring inflation", "Avoiding tax planning", "Skipping an emergency fund"],
        correctIndex: 0,
        outcomeIds: ["retirement-planning"],
      },
      {
        question: "What does diversification primarily help reduce?",
        options: ["Taxes owed", "Investment risk", "Account fees", "Inflation"],
        correctIndex: 1,
        outcomeIds: ["risk-assessment"],
      },
      {
        question: "An emergency fund should typically cover how many months of expenses?",
        options: ["0-1 months", "3-6 months", "24 months", "It is not necessary"],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "Which document outlines a client's personalized financial plan?",
        options: ["A tax return", "A financial plan report", "A loan agreement", "A pay stub"],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
    ],
  },
  {
    id: "stock-market",
    category: "Investment Management",
    image:
      "https://images.unsplash.com/photo-1508385082359-f38ae991e8f2?auto=format&fit=crop&w=1000&q=60",
    credits: 2,
    isFree: true,
    deliveryFormat: "video",
    title: "Fundamentals of Stock Market Investing",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "Free",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "45 Hours",
    assessmentAvailable: "Available",
    description: [
      "This course introduces the core concepts of the stock market, including how equities are traded and valued.",
      "Learners will explore technical and fundamental analysis techniques used by investors.",
      "Practical exercises help build confidence in making informed investment decisions.",
    ],
    learningObjectives: [
      "Understand how stock exchanges and equity markets function.",
      "Learn to read and interpret stock charts and financial statements.",
      "Build a diversified investment portfolio aligned with personal goals.",
      "Apply risk management principles to protect capital.",
    ],
    reasonsToEnroll: [
      "Learn practical investing skills applicable from day one.",
      "Understand market cycles and how to navigate volatility.",
      "Build the confidence to start your own investment portfolio.",
      "Access curated tools used by professional investors.",
    ],
    idealParticipants: [
      "Beginners who want a solid foundation in stock market investing.",
      "Working professionals looking to grow personal wealth.",
      "Finance students wanting practical market exposure.",
    ],
    skills: [
      "Tools you will master in the Fundamentals of Stock Market Investing course include:",
      "- Stock Screener Platforms",
      "- Charting and Technical Analysis Tools",
      "- Portfolio Tracking Applications",
    ],
    faqs: [
      {
        question: "Do I need prior experience to take this course?",
        answer: "No prior experience is required. The course starts from the basics.",
      },
      {
        question: "Is this course free?",
        answer: "Yes, this course is completely free to enroll in.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What does a stock represent?",
        options: ["A loan to a company", "Ownership in a company", "A government bond", "A savings account"],
        correctIndex: 1,
        outcomeIds: ["investment-strategy"],
      },
      {
        question: "Which analysis method focuses on price charts and trends?",
        options: ["Fundamental analysis", "Technical analysis", "Tax analysis", "Credit analysis"],
        correctIndex: 1,
        outcomeIds: ["quantitative-analysis"],
      },
      {
        question: "What is a diversified portfolio designed to do?",
        options: ["Concentrate risk in one stock", "Spread risk across assets", "Guarantee profits", "Avoid the stock market"],
        correctIndex: 1,
        outcomeIds: ["portfolio-management"],
      },
      {
        question: "What does 'market volatility' refer to?",
        options: ["Steady, unchanging prices", "The rate at which prices rise or fall", "Dividend payouts", "Broker commissions"],
        correctIndex: 1,
        outcomeIds: ["risk-assessment"],
      },
    ],
  },
  {
    id: "personal-finance",
    category: "Personal Finance",
    image:
      "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1000&q=60",
    credits: 3,
    isFree: false,
    deliveryFormat: "self_paced",
    title: "Personal Finance & Budgeting Masterclass",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "$29",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "50 Hours",
    assessmentAvailable: "Available",
    description: [
      "Learn how to take control of your personal finances through effective budgeting and saving strategies.",
      "This course covers debt management, emergency planning, and long-term wealth building.",
    ],
    learningObjectives: [
      "Create and maintain a realistic personal budget.",
      "Develop strategies to reduce debt and build savings.",
      "Plan for major life expenses and emergencies.",
    ],
    reasonsToEnroll: [
      "Take control of your day-to-day finances.",
      "Learn practical tools for saving and budgeting.",
      "Build a roadmap toward long-term financial security.",
    ],
    idealParticipants: [
      "Anyone looking to improve their personal money management skills.",
      "Young professionals starting their financial journey.",
      "Families planning long-term budgets.",
    ],
    skills: [
      "Tools you will master in the Personal Finance & Budgeting Masterclass include:",
      "- Budgeting Apps and Spreadsheets",
      "- Expense Tracking Tools",
      "- Savings Goal Planners",
    ],
    faqs: [
      {
        question: "Will this help me pay off debt faster?",
        answer: "Yes, the course includes proven strategies for accelerating debt repayment.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the main purpose of a budget?",
        options: ["To restrict all spending", "To plan and track income and expenses", "To avoid saving", "To increase debt"],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "Which of these is considered a 'good' debt in most cases?",
        options: ["High-interest credit card debt", "A reasonable mortgage", "Payday loans", "Unpaid utility bills"],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "What should typically be prioritized before investing?",
        options: ["Building an emergency fund", "Maximizing credit card spending", "Buying luxury items", "Ignoring high-interest debt"],
        correctIndex: 0,
        outcomeIds: ["financial-planning"],
      },
      {
        question: "What is a 'savings goal'?",
        options: ["A random spending limit", "A target amount saved for a specific purpose", "A type of loan", "A tax deduction"],
        correctIndex: 1,
        outcomeIds: ["financial-planning"],
      },
    ],
  },
  {
    id: "mutual-funds",
    category: "Investment",
    image:
      "https://images.unsplash.com/photo-1531973576160-7125cd663d86?auto=format&fit=crop&w=1000&q=60",
    credits: 2,
    isFree: false,
    deliveryFormat: "blended",
    title: "Mutual Funds & SIP Investing",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "$23",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "40 Hours",
    assessmentAvailable: "Available",
    description: [
      "Understand how mutual funds work and how systematic investment plans (SIPs) help build wealth over time.",
      "Compare fund types and learn to select funds aligned with your risk appetite.",
    ],
    learningObjectives: [
      "Understand different types of mutual funds and their risk profiles.",
      "Learn how SIPs work and their advantages over lump-sum investing.",
      "Evaluate fund performance using key metrics.",
    ],
    reasonsToEnroll: [
      "Learn a low-effort way to build long-term wealth.",
      "Understand how to pick funds that match your goals.",
      "Avoid common mistakes made by new mutual fund investors.",
    ],
    idealParticipants: [
      "New investors exploring mutual funds for the first time.",
      "Anyone wanting to automate long-term investing via SIPs.",
    ],
    skills: [
      "Tools you will master in the Mutual Funds & SIP Investing course include:",
      "- Fund Comparison Platforms",
      "- SIP Return Calculators",
    ],
    faqs: [
      {
        question: "What is a SIP?",
        answer: "A Systematic Investment Plan lets you invest a fixed amount regularly into a mutual fund.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What does SIP stand for?",
        options: ["Systematic Investment Plan", "Standard Interest Payment", "Stock Index Purchase", "Secure Investment Policy"],
        correctIndex: 0,
        outcomeIds: ["investment-strategy"],
      },
      {
        question: "What is a key advantage of SIPs over lump-sum investing?",
        options: ["Guaranteed high returns", "Dollar cost averaging over time", "No market risk at all", "Instant liquidity"],
        correctIndex: 1,
        outcomeIds: ["quantitative-analysis"],
      },
      {
        question: "Which factor is most important when selecting a mutual fund?",
        options: ["Fund manager's favorite color", "Fund's risk profile and past performance", "Number of employees at the AMC", "The office location"],
        correctIndex: 1,
        outcomeIds: ["portfolio-management"],
      },
      {
        question: "What does 'NAV' stand for in mutual funds?",
        options: ["Net Asset Value", "New Account Value", "National Average Value", "Net Annual Volume"],
        correctIndex: 0,
        outcomeIds: ["quantitative-analysis"],
      },
    ],
  },
  {
    id: "tax-planning",
    category: "Taxation",
    image:
      "https://images.unsplash.com/photo-1554224154-26032ffc0d07?auto=format&fit=crop&w=1000&q=60",
    credits: 3,
    isFree: false,
    deliveryFormat: "reading",
    title: "Tax Planning for Individuals",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "$25",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "55 Hours",
    assessmentAvailable: "Available",
    description: [
      "Learn how to legally minimize your tax liability through effective planning and available deductions.",
      "This course covers income tax basics, exemptions, and filing best practices.",
    ],
    learningObjectives: [
      "Understand the fundamentals of individual income tax.",
      "Identify eligible deductions and exemptions.",
      "Plan investments to optimize tax outcomes.",
    ],
    reasonsToEnroll: [
      "Save money through legitimate tax planning strategies.",
      "Understand the tax filing process with confidence.",
      "Avoid common errors that lead to penalties.",
    ],
    idealParticipants: [
      "Salaried individuals wanting to optimize their taxes.",
      "Freelancers and consultants managing their own filings.",
    ],
    skills: [
      "Tools you will master in the Tax Planning for Individuals course include:",
      "- Tax Filing Software",
      "- Deduction Tracking Tools",
    ],
    faqs: [
      {
        question: "Does this course cover the latest tax regulations?",
        answer: "Yes, the content is updated to reflect the current financial year's tax rules.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the purpose of tax planning?",
        options: ["To evade taxes illegally", "To legally minimize tax liability", "To avoid filing returns", "To maximize penalties"],
        correctIndex: 1,
        outcomeIds: ["tax-planning"],
      },
      {
        question: "Which of these commonly reduces taxable income?",
        options: ["Eligible deductions and exemptions", "Ignoring investment proofs", "Late filing", "Not declaring income"],
        correctIndex: 0,
        outcomeIds: ["tax-planning"],
      },
      {
        question: "What happens if you miss the income tax filing deadline?",
        options: ["Nothing at all", "You may face penalties or interest", "You get a refund automatically", "Your taxes are waived"],
        correctIndex: 1,
        outcomeIds: ["regulatory-compliance"],
      },
      {
        question: "What is GST an example of?",
        options: ["Income tax", "An indirect tax on goods and services", "A retirement scheme", "A type of mutual fund"],
        correctIndex: 1,
        outcomeIds: ["regulatory-compliance"],
      },
    ],
  },
  {
    id: "corporate-finance",
    category: "Corporate Finance",
    image:
      "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1000&q=60",
    credits: 3,
    isFree: false,
    deliveryFormat: "live",
    title: "Corporate Finance Fundamentals",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "$31",
    contentProvider: "FinanceED 360",
    certificateEarned: "Participation Certificate",
    duration: "60 Hours",
    assessmentAvailable: "Available",
    description: [
      "Explore how companies make financial decisions around capital structure, budgeting, and valuation.",
      "This course blends theory with real-world case studies of corporate financial strategy.",
    ],
    learningObjectives: [
      "Understand capital budgeting and investment appraisal techniques.",
      "Learn how companies structure debt and equity financing.",
      "Analyze company valuation methods used in corporate finance.",
    ],
    reasonsToEnroll: [
      "Build a strong foundation in corporate financial decision-making.",
      "Learn frameworks used by finance teams at leading companies.",
      "Prepare for roles in corporate finance and FP&A.",
    ],
    idealParticipants: [
      "Finance and business students preparing for corporate roles.",
      "Professionals moving into finance or FP&A functions.",
    ],
    skills: [
      "Tools you will master in the Corporate Finance Fundamentals course include:",
      "- Financial Modeling Software",
      "- Valuation Frameworks",
      "- Capital Budgeting Tools",
    ],
    faqs: [
      {
        question: "Is this course suitable for non-finance professionals?",
        answer: "Yes, the course builds up from foundational concepts and is accessible to all backgrounds.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the primary goal of capital budgeting?",
        options: ["Evaluating long-term investment decisions", "Paying monthly salaries", "Filing tax returns", "Managing petty cash"],
        correctIndex: 0,
        outcomeIds: ["capital-budgeting"],
      },
      {
        question: "What does 'capital structure' refer to?",
        options: ["A company's office layout", "The mix of debt and equity financing", "The org chart", "Marketing budget allocation"],
        correctIndex: 1,
        outcomeIds: ["capital-budgeting"],
      },
      {
        question: "Which method is commonly used to value a company?",
        options: ["Discounted Cash Flow (DCF)", "Random estimation", "Guesswork", "Employee headcount"],
        correctIndex: 0,
        outcomeIds: ["valuation"],
      },
      {
        question: "What does WACC stand for?",
        options: ["Weighted Average Cost of Capital", "World Accounting Currency Code", "Wide Asset Class Category", "Working Annual Cash Cycle"],
        correctIndex: 0,
        outcomeIds: ["valuation"],
      },
    ],
  },
  {
    id: "hand-splinting",
    category: "Health Sciences",
    image:
      "https://images.unsplash.com/photo-1587351021355-a479a299d2f9?auto=format&fit=crop&w=1000&q=60",
    credits: 3,
    isFree: true,
    deliveryFormat: "interactive",
    title: "Certificate Course in Hand Splinting",
    lessons: 15,
    mockAssessments: "N/A",
    gradedAssessments: "N/A",
    certification: "N/A",
    price: "Free",
    contentProvider: "Manipal College of Health Professions",
    certificateEarned: "Participation Certificate",
    duration: "60 Hours",
    assessmentAvailable: "Available",
    certificateFee: 29,
    description: [
      "The Certificate Course in Hand Splinting introduces the principles of hand anatomy, biomechanics, and splint design.",
      "The course covers assessment, material selection, and fabrication of various splints for rehabilitation and therapy.",
      "Learners gain practical skills through real-time sessions in designing and applying functional hand splints.",
    ],
    learningObjectives: [
      "Understand hand anatomy, biomechanics, and functional movement.",
      "Learn principles of splinting and types of splints used in clinical settings.",
      "Gain hands-on experience in assessing, designing, and fabricating hand splints.",
      "Explore material selection, fitting, and patient training techniques.",
      "Understand post-splint care, adjustments, and documentation.",
    ],
    reasonsToEnroll: [
      "Build a practical, job-ready skill in a specialized area of hand therapy.",
      "Learn directly from experts at a leading health sciences institution.",
      "Gain confidence through real-time, hands-on splinting sessions.",
      "Add a recognized certification to your allied health credentials.",
    ],
    idealParticipants: [
      "Occupational and physical therapy students and professionals.",
      "Hand therapists looking to formalize their splinting skills.",
      "Rehabilitation and orthopedic care practitioners.",
      "Anyone working in clinical settings that involve hand injury recovery.",
    ],
    skills: [
      "Tools you will master in the Certificate Course in Hand Splinting course include:",
      "- Splint Fabrication Materials",
      "- Hand Assessment Techniques",
      "- Patient Fitting and Training Methods",
    ],
    faqs: [
      {
        question: "Is enrollment in this course free?",
        answer:
          "Yes, enrollment is completely free. An official certificate is optional and can be purchased after completing the course.",
      },
      {
        question: "Do I need a clinical background to take this course?",
        answer:
          "A background in therapy or rehabilitation is helpful but not required to understand the fundamentals.",
      },
    ],
    assessmentQuestions: [
      {
        question: "What is the primary goal of hand splinting?",
        options: [
          "To improve cosmetic appearance",
          "To immobilize, support, or correct hand function",
          "To increase blood flow",
          "To strengthen hand muscles",
        ],
        correctIndex: 1,
        outcomeIds: ["client-advisory"],
      },
      {
        question: "Which bones form the wrist joint?",
        options: ["Carpals", "Metacarpals", "Radius and Ulna", "Phalanges"],
        correctIndex: 2,
        outcomeIds: ["client-advisory"],
      },
      {
        question: "Which material is most commonly used in thermoplastic splints?",
        options: ["Polyethylene", "Polypropylene", "Low-temperature thermoplastic", "Silicone rubber"],
        correctIndex: 2,
        outcomeIds: ["regulatory-compliance"],
      },
      {
        question: "What is a static splint primarily designed to do?",
        options: ["Allow free joint movement", "Immobilize a joint", "Increase joint flexibility", "Provide resistance training"],
        correctIndex: 1,
        outcomeIds: ["regulatory-compliance"],
      },
      {
        question: "Which of these is a key consideration when fitting a splint?",
        options: ["Patient comfort and pressure distribution", "Splint color", "Splint brand", "Splint weight only"],
        correctIndex: 0,
        outcomeIds: ["client-advisory"],
      },
    ],
  },
];

/**
 * Live registry for final-assessment question banks, mirroring `learning.ts`'s live plan
 * registry. Seeded from each course's `assessmentQuestions`, kept in sync by
 * `CourseContentContext` so trainer-authored edits are visible to pure consumers (like
 * `gamification.ts`) that can't use React context directly.
 */
let liveAssessmentQuestions: Record<string, AssessmentQuestion[]> = Object.fromEntries(
  courses.map((course) => [course.id, course.assessmentQuestions])
);

export function getCourseAssessmentQuestions(courseId: string): AssessmentQuestion[] {
  return liveAssessmentQuestions[courseId] ?? [];
}

export function setLiveAssessmentQuestions(courseId: string, questions: AssessmentQuestion[]) {
  liveAssessmentQuestions = { ...liveAssessmentQuestions, [courseId]: questions };
}

/**
 * Live registry for the course catalog itself, mirroring the assessment-questions registry
 * above. Seeded from the static `courses` array; `CourseContentContext` keeps it in sync so
 * Admin-authored courses/metadata edits are visible to every existing `getCourseById` caller
 * and to `getLiveCourses()` (used by the few "browse all courses" list views) without churn.
 */
let liveCourses: Record<string, CourseDetail> = Object.fromEntries(
  courses.map((course) => [course.id, course])
);

export function getCourseById(id: string): CourseDetail | undefined {
  return liveCourses[id];
}

export function getLiveCourses(): CourseDetail[] {
  return Object.values(liveCourses);
}

export function setLiveCourses(next: Record<string, CourseDetail>) {
  liveCourses = next;
}
