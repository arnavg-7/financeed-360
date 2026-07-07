export type TicketStatus = "Closed" | "In Review" | "Rejected";

export interface Ticket {
  id: string;
  category: string;
  subject: string;
  attachment?: string;
  status: TicketStatus;
  closedOn?: string;
}

export const initialTickets: Ticket[] = [
  {
    id: "#20240101",
    category: "Career Services",
    subject: "Resume/CV Review and Optimization",
    attachment: "Resume.pdf",
    status: "Closed",
    closedOn: "23-12-23",
  },
  {
    id: "#20240102",
    category: "Career Services",
    subject: "Job Placement Assistance",
    status: "In Review",
  },
  {
    id: "#20240103",
    category: "Career Services",
    subject: "Career Counseling and Guidance",
    status: "Rejected",
    closedOn: "23-12-23",
  },
];

export interface Faq {
  question: string;
  answer: string;
}

export const supportFaqs: Faq[] = [
  {
    question: "How do I enroll in a course?",
    answer:
      "Open any course from the Courses page and click Enroll Now or Enroll For Free. Paid courses require approval and payment before you can start; free courses may still require approval depending on the course.",
  },
  {
    question: "How long does course approval take?",
    answer:
      "Approvals are typically processed within a few business days. You'll see your enrollment status update automatically on the course page.",
  },
  {
    question: "How do I download my certificate?",
    answer:
      "Once a course is marked Certified, go to Certificates in the sidebar and click Download or View next to the relevant certificate.",
  },
  {
    question: "Can I get a refund after enrolling in a paid course?",
    answer:
      "Refund requests are handled on a case-by-case basis. Raise a query below with your enrollment details and our support team will assist you.",
  },
  {
    question: "How do I contact support about a specific course?",
    answer:
      "Use the Raise a Query option on this page and mention the course name in your message so our team can route it correctly.",
  },
];
