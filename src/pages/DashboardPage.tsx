import Shell from "../components/Shell";
import PageHeader from "../components/PageHeader";
import HeroBanner from "../components/HeroBanner";
import StatsRow from "../components/StatsRow";
import RecommendedCourses from "../components/RecommendedCourses";
import LatestUpdates from "../components/LatestUpdates";
import MyCourses from "../components/MyCourses";
import FeaturedCourseProgress from "../components/FeaturedCourseProgress";

export default function DashboardPage() {
  return (
    <Shell>
      <PageHeader title="Aaron Smith" welcome />
      <HeroBanner />

      <div className="flex gap-6">
        <div className="flex flex-1 flex-col gap-6">
          <StatsRow />
          <RecommendedCourses />
        </div>

        <div className="flex w-[460px] shrink-0 flex-col gap-6">
          <LatestUpdates />
          <div className="flex gap-6">
            <MyCourses />
            <FeaturedCourseProgress />
          </div>
        </div>
      </div>
    </Shell>
  );
}
