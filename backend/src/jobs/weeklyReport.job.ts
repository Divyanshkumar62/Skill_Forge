import cron from "node-cron";
import User from "../models/user.model";
import { Habit } from "../models/habit.model";
import { DailyTask } from "../models/dailyTask.model";
import { createNotification } from "../utils/notify";

/**
 * Weekly progress report notification. Runs Sunday evening and summarises
 * the last 7 days of completions, streak, and XP. Respects weeklyReports.
 */
export const startWeeklyReportJob = () => {
  cron.schedule("0 18 * * 0", async () => {
    console.log("Running weekly report job...");
    try {
      const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const users = await User.find({}).select("_id xp currentStreak").lean();

      for (const user of users) {
        const habits = await Habit.find({ user: user._id })
          .select("completedDates")
          .lean();
        const habitCompletions = habits.reduce(
          (count, habit) =>
            count +
            (habit.completedDates ?? []).filter(
              (date) => new Date(date) >= since
            ).length,
          0
        );
        const taskCompletions = await DailyTask.countDocuments({
          user: user._id,
          completed: true,
          completedAt: { $gte: since },
        });
        const total = habitCompletions + taskCompletions;

        await createNotification(
          String(user._id),
          `Weekly report: ${total} completion${total === 1 ? "" : "s"} in the last 7 days · ${user.currentStreak || 0}-day streak · ${user.xp || 0} lifetime XP.`,
          "tip",
          "weeklyReports"
        );
      }

      console.log(`Weekly report job completed for ${users.length} user(s)`);
    } catch (error) {
      console.error("Error in weekly report job:", error);
    }
  });
};
