import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import HeroBanner from "../components/HeroBanner";
import StatsRow from "../components/StatsRow";
import RecommendedCourses from "../components/RecommendedCourses";
import LatestUpdates from "../components/LatestUpdates";
import MyCoursesSection from "../components/MyCoursesSection";

export default function DashboardPage() {
  return (
    <Shell>
      <PageHeader title="Aaron Smith" welcome />
      <HeroBanner />

      <div className="flex min-h-0 flex-1 gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <StatsRow />
          <RecommendedCourses />
        </div>

        <div className="flex min-h-0 w-[460px] shrink-0 flex-col gap-6">
          <LatestUpdates />
          <MyCoursesSection />
        </div>
      </div>
    </Shell>
  );
}
