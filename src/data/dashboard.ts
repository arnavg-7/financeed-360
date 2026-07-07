import { courses } from "./courses";

export const recommendedCourses = courses.filter((course) =>
  ["cfp-essentials", "stock-market"].includes(course.id)
);

export interface Update {
  id: string;
  author: string;
  date: string;
  tag: string;
  title: string;
  body: string;
}

export const latestUpdates: Update[] = [
  {
    id: "update-1",
    author: "FinanceEd",
    date: "05 Oct 2025",
    tag: "Announcement",
    title: "Inside Silicon: A Glimpse into Finance at Scale",
    body: "Explore the dynamic world of Financial Technology and Investment Strategies! Join leading experts as they delve into the latest trends in finance, emphasizing risk management, portfolio optimization, and the impact of automation on investment decisions.",
  },
];
