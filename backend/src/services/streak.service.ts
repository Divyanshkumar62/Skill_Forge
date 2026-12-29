import User from "../models/user.model";
import { createNotification } from "../utils/notify";

export const updateStreak = async (userId: string) => {
    const user = await User.findById(userId);

    if (!user) return;

    const today = new Date();
    const last = user.lastActivityDate ? new Date(user.lastActivityDate) : null;

    const isSameDay = last && today.toDateString() === last.toDateString();
    const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
    const isYesterday = last && yesterday.toDateString() === last.toDateString();

    if (isSameDay) return;

    if (isYesterday) {
        user.currentStreak += 1;
    } else if (last && (user.streakFreezes || 0) > 0) {
        // A purchased Streak Freeze bridges one missed day automatically.
        user.streakFreezes -= 1;
        user.currentStreak += 1;
        await createNotification(
            user._id.toString(),
            `Streak Freeze used to protect your streak. ${user.streakFreezes} remaining.`,
            "reminder",
            "streakReminders"
        );
    } else {
        user.currentStreak = 1;
    }

    if (user.currentStreak > user.longestStreak) {
        user.longestStreak = user.currentStreak;
    }

    user.lastActivityDate = today;
    await user.save();
};
