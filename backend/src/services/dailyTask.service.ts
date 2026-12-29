import { DailyTask } from "../models/dailyTask.model";
import Goal from "../models/goal.model";
import { checkAndAwardBadges } from "./badge.service";
import { updateStreak } from "./streak.service";
import { awardCompletionXP } from "./xp.service";

/**
 * Keep a milestone-free goal in sync with the tasks linked to it.
 * Goals with milestones stay milestone-driven; linked tasks are shown on the
 * goal card but don't overwrite milestone progress.
 */
const syncGoalFromLinkedTasks = async (goalId?: unknown) => {
    if (!goalId) return;
    const goal = await Goal.findById(goalId);
    if (!goal || goal.milestones.length > 0) return;

    const linkedTasks = await DailyTask.find({ goal: goalId }).select("completed");
    const total = linkedTasks.length;
    const done = linkedTasks.filter((task) => task.completed).length;
    goal.progress = total > 0 ? Math.round((done / total) * 100) : 0;
    goal.status = total > 0 && done === total ? "completed" : done > 0 ? "in-progress" : "pending";
    await goal.save();
};

export const createTask = async (data: any) => {
    const task = await DailyTask.create(data);
    await syncGoalFromLinkedTasks(task.goal);
    return task;
}

export const getAllTasks = async (userId: string) => {
    return await DailyTask.find({ user: userId });
}

export const getTodayTasks = async (userId: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return await DailyTask.find({
        user: userId,
        dueDate: { $gte: today, $lt: tomorrow }
    });
}

export const updateTask = async (taskId: string, userId: string, updateData: any) => {
    const updates: any = { ...updateData };

    if (updates.completed === false) {
        delete updates.completedAt;
        const task = await DailyTask.findOneAndUpdate(
            { _id: taskId, user: userId },
            { $set: { ...updates, completed: false }, $unset: { completedAt: 1 } },
            { new: true }
        );
        if (!task) throw new Error("Task not found or unauthorized");
        await syncGoalFromLinkedTasks(task.goal);
        return task;
    }

    if (updates.completed === true && !updates.completedAt) {
        updates.completedAt = new Date();
    }

    const task = await DailyTask.findOneAndUpdate(
        { _id: taskId, user: userId },
        updates,
        { new: true }
    );
    if (!task) throw new Error("Task not found or unauthorized");
    await syncGoalFromLinkedTasks(task.goal);
    return task;
}

export const completeTask = async (taskId: string, userId: string) => {
    const task = await DailyTask.findOneAndUpdate(
        { _id: taskId, user: userId },
        { completed: true, completedAt: new Date() },
        { new: true }
    );
    if(!task)
        throw new Error("Task not found or unauthorized")

    await syncGoalFromLinkedTasks(task.goal);

    await awardCompletionXP(userId, 5);
    await updateStreak(userId);
    await checkAndAwardBadges(userId);

    return task;
};

export const deleteTask = async (taskId: string, userId: string) => {
    const task = await DailyTask.findOneAndDelete({ _id: taskId, user: userId });
    if (task) await syncGoalFromLinkedTasks(task.goal);
    return task;
}
