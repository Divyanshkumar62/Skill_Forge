import { Request, Response } from "express";
import { Activity } from "../models/activity.model";
import Goal from "../models/goal.model";
import { Habit } from "../models/habit.model";
import { DailyTask } from "../models/dailyTask.model";
import User from "../models/user.model";


export const getWeeklyActivity = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const start = new Date();
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 999);

    const activities = await Activity.aggregate([
      {
        $match: {
          user: userId,
          type: { $ne: "login" },
          createdAt: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const result: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      result[key] = 0;
    }

    activities.forEach((item) => {
      result[item._id] = item.count;
    });

    res.json(result);
  } catch (error) {
    console.error("Error getting weekly activity:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

// Phase 7: Analytics & Progress Reporting
export const getAnalyticsOverview = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    // Get user data
    const user = await User.findById(userId).select("xp level");
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    // Get recent activity for streak calculation
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const recentActivities = await Activity.find({
      user: userId,
      createdAt: { $gte: last30Days }
    }).sort({ createdAt: -1 });

    // Calculate consistency score (days with activity in last 30 days)
    const activityDays = new Set();
    recentActivities.forEach(activity => {
      const dateStr = activity.createdAt.toISOString().slice(0, 10);
      activityDays.add(dateStr);
    });
    const consistencyScore = Math.round((activityDays.size / 30) * 100);

    // Calculate current longest streak
    let currentStreak = 0;
    let longestStreak = 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Simple streak calculation - could be enhanced
    for (let i = 0; i < 30; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);

      const dateStr = checkDate.toISOString().slice(0, 10);
      if (activityDays.has(dateStr)) {
        currentStreak++;
        longestStreak = Math.max(longestStreak, currentStreak);
      } else {
        currentStreak = 0;
      }
    }

    // Get weekly XP data
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);
    startOfWeek.setHours(0, 0, 0, 0);

    const weeklyActivities = await Activity.find({
      user: userId,
      createdAt: { $gte: startOfWeek }
    });

    // Aggregate XP by day for the week
    const xpByDay: Record<string, number> = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(startOfWeek);
      date.setDate(date.getDate() + i);
      const key = date.toISOString().slice(0, 10);
      xpByDay[key] = 0;
    }

    weeklyActivities.forEach(activity => {
      const dateStr = activity.createdAt.toISOString().slice(0, 10);
      xpByDay[dateStr] = (xpByDay[dateStr] || 0) + 1; // Simplified - assume 1 XP per activity
    });

    const response = {
      overview: {
        totalXp: user.xp,
        currentLevel: user.level,
        nextLevelXp: (user.level + 1) * 100,
        consistencyScore,
        currentStreak,
        longestStreak
      },
      weeklyXp: xpByDay
    };

    res.json(response);
  } catch (error) {
    console.error("Error getting analytics overview:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const getSkillTree = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    // Get all user habits for "skills" data
    const habits = await Habit.find({ user: userId });
    const goals = await Goal.find({ owner: userId });

    // Calculate skill axes based on activity types
    const skillAxes = {
      productivity: { name: "Productivity", points: 0, maxPoints: 1000 },
      discipline: { name: "Discipline", points: 0, maxPoints: 1000 },
      learning: { name: "Learning", points: 0, maxPoints: 1000 },
      health: { name: "Health", points: 0, maxPoints: 1000 }
    };

    // Calculate points based on habit streaks and goal completion
    habits.forEach((habit: any) => {
      const streakPoints = (habit.streakCount || 0) * 10;
      const frequencyPoints = habit.frequency === 'daily' ? 50 : 25;

      const title = habit.title.toLowerCase();
      if (title.includes('health') || title.includes('exercise') || title.includes('fitness')) {
        skillAxes.health.points += streakPoints + frequencyPoints;
      } else if (title.includes('read') || title.includes('learn') || title.includes('study')) {
        skillAxes.learning.points += streakPoints + frequencyPoints;
      } else {
        skillAxes.productivity.points += streakPoints + frequencyPoints;
      }

      skillAxes.discipline.points += streakPoints;
    });

    // Reward goal completion - use constant values
    goals.forEach((goal: any) => {
      if (goal.status === 'completed') {
        skillAxes.productivity.points += 50;
        skillAxes.discipline.points += 30;
      }
    });

    // Also get recent activity counts
    const startOfMonth = new Date();
    startOfMonth.setDate(1); // First day of current month

    const monthlyActivities = await Activity.find({
      user: userId,
      createdAt: { $gte: startOfMonth }
    });

    const response = {
      skillTree: {
        axes: skillAxes,
        monthlyActivityCount: monthlyActivities.length,
        currentLevel: Math.floor(Object.values(skillAxes).reduce((acc, axis) => acc + axis.points, 0) / 100)
      }
    };

    res.json(response);
  } catch (error) {
    console.error("Error getting skill tree:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const getHeatmapData = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const pastYear = new Date();
    pastYear.setDate(pastYear.getDate() - 364);
    pastYear.setHours(0, 0, 0, 0);

    // Activity entries cover logins, goals, milestones, rewards, etc.
    const activities = await Activity.aggregate([
      {
        $match: {
          user: userId,
          createdAt: { $gte: pastYear },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
    ]);

    // Merge habit check-ins and completed tasks so every active day counts.
    const habits = await Habit.find({ user: userId }).select("completedDates");
    const tasks = await DailyTask.find({
      user: userId,
      completed: true,
      completedAt: { $gte: pastYear },
    }).select("completedAt");

    const counts = new Map<string, number>();
    const addDate = (value: Date | string) => {
      const date = new Date(value);
      if (Number.isNaN(date.getTime()) || date < pastYear) return;
      const key = date.toISOString().slice(0, 10);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    };

    for (const item of activities as Array<{ _id: string; count: number }>) {
      counts.set(item._id, (counts.get(item._id) ?? 0) + item.count);
    }
    for (const habit of habits) {
      for (const completedDate of habit.completedDates) {
        addDate(completedDate);
      }
    }
    for (const task of tasks) {
      if (task.completedAt) addDate(task.completedAt);
    }

    const heatmap = Array.from(counts.entries())
      .map(([_id, count]) => ({ _id, count }))
      .sort((a, b) => a._id.localeCompare(b._id));

    res.json(heatmap);
  } catch (error) {
    console.error("Error getting heatmap data:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const getXpSummary = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }

    const user = await User.findById(userId).select("xp level");
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({
      xp: user.xp,
      level: user.level,
      nextLevelXp: (user.level + 1) * 100,
    });
  } catch (error) {
    console.error("Error getting XP summary:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
