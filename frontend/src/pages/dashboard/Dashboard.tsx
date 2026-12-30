import { useEffect } from "react";
import DashboardLayout from "../../layouts/DashboardLayout";
import { PageHeader } from "../../components/ui";
import { useAuth } from "../../features/auth/store";
import { useGreeting } from "../../hooks/useGreeting";
import { useHabits } from "../../features/habits/store";
import { useDailyTasks } from "../../features/dailyTasks/store";
import { useGamification } from "../../features/gamification/store";
import { useAnalytics } from "../../features/analytics/store";
import XpBar from "../../components/gamification/XpBar";
import StreakTracker from "../../components/gamification/StreakTracker";
import BadgeDisplay from "../../components/gamification/BadgeDisplay";
import ActivityChart from "../../components/analytics/ActivityChart";
import ProgressOverview from "../../components/analytics/ProgressOverview";
import ContributionHeatmap from "../../components/analytics/ContributionHeatmap";

export default function Dashboard() {
  const userName = useAuth((state) => state.user?.name);
  const greeting = useGreeting(userName);
  const { habits, fetchHabits } = useHabits();
  const { tasks, fetchTodayTasks } = useDailyTasks();
  const { xp, level, streak, badges, loadBadgeData } = useGamification();
  const {
    weeklyActivity,
    heatmapData,
    heatmapLoading,
    heatmapError,
    fetchWeeklyActivity,
    fetchHeatmapData,
  } = useAnalytics();

  useEffect(() => {
    fetchHabits();
    fetchTodayTasks();
    fetchWeeklyActivity();
    fetchHeatmapData();
    loadBadgeData();
  }, [
    fetchHabits,
    fetchTodayTasks,
    fetchWeeklyActivity,
    fetchHeatmapData,
    loadBadgeData,
  ]);

  const pendingTasks = tasks.filter((task) => !task.completed).length;
  const completedTasks = tasks.filter((task) => task.completed).length;
  const activeHabits = habits.length;

  return (
    <DashboardLayout>
      <PageHeader
        title={greeting}
        description="Here's your progress at a glance."
      />

      <div className="space-y-6">
        {/* Progression row */}
        <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
          <XpBar currentXp={xp} level={level} />
          <StreakTracker
            current={streak.current}
            longest={streak.longest}
            lastUpdated={streak.lastUpdated}
          />
          <BadgeDisplay
            badges={badges}
            maxDisplay={4}
            className="md:col-span-2 xl:col-span-1"
          />
        </div>

        {/* Analytics row */}
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-5">
          <ActivityChart
            data={weeklyActivity}
            className="min-w-0 lg:col-span-3"
          />
          <ProgressOverview
            activeHabits={activeHabits}
            pendingTasks={pendingTasks}
            completedTasks={completedTasks}
            className="min-w-0 lg:col-span-2"
          />
        </div>

        {/* Contributions */}
        <ContributionHeatmap
          data={heatmapData}
          loading={heatmapLoading}
          error={heatmapError}
          onRetry={fetchHeatmapData}
        />
      </div>
    </DashboardLayout>
  );
}
