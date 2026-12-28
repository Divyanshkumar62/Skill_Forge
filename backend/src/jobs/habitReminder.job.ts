import cron from "node-cron";
import { Habit } from "../models/habit.model";
import { checkIfHabitIsDueToday } from "../services/habit.service";
import { createNotification } from "../utils/notify";

/**
 * Daily habit reminder. One notification per user that lists habits which
 * were due today and are still unchecked. Respects habitReminders preference.
 */
export const startHabitReminderJob = () => {
  cron.schedule("0 18 * * *", async () => {
    console.log("Running habit reminder job...");
    try {
      const now = new Date();
      const today = now.toDateString();
      const habits = await Habit.find({}).lean();
      const pendingByUser = new Map<string, string[]>();

      for (const habit of habits) {
        if (!checkIfHabitIsDueToday(habit, now)) continue;
        const doneToday = (habit.completedDates ?? []).some(
          (date) => new Date(date).toDateString() === today
        );
        if (doneToday) continue;
        const userId = String(habit.user);
        const list = pendingByUser.get(userId) ?? [];
        list.push(habit.title);
        pendingByUser.set(userId, list);
      }

      for (const [userId, titles] of pendingByUser) {
        const shown = titles
          .slice(0, 3)
          .map((title) => `"${title}"`)
          .join(", ");
        const extra = titles.length > 3 ? ` and ${titles.length - 3} more` : "";
        const verb = titles.length === 1 ? "is" : "are";
        await createNotification(
          userId,
          `Habit reminder: ${shown}${extra} ${verb} still waiting for you today.`,
          "reminder",
          "habitReminders"
        );
      }

      console.log(
        `Habit reminder job completed: ${pendingByUser.size} user(s) reminded`
      );
    } catch (error) {
      console.error("Error in habit reminder job:", error);
    }
  });
};
