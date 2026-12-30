import { create } from "zustand";
import { useHabits } from "../features/habits/store";
import { useDailyTasks } from "../features/dailyTasks/store";

export type CelebrationKind =
  | "task"
  | "habit"
  | "milestone"
  | "goal"
  | "all-tasks"
  | "all-habits"
  | "perfect-day";

export interface CelebrationItem {
  id: number;
  kind: CelebrationKind;
  title: string;
  subtitle?: string;
  /** Big celebrations also show the full-screen "Hooray" overlay. */
  big: boolean;
}

interface CelebrationState {
  items: CelebrationItem[];
  push: (item: Omit<CelebrationItem, "id">) => void;
  dismiss: (id: number) => void;
}

let sequence = 0;

export const useCelebration = create<CelebrationState>((set) => ({
  items: [],
  push: (item) =>
    set((state) => ({
      items: [...state.items, { ...item, id: ++sequence }],
    })),
  dismiss: (id) =>
    set((state) => ({
      items: state.items.filter((item) => item.id !== id),
    })),
}));

/** Fire confetti, and optionally the full-screen "Hooray" overlay. */
export function celebrate(
  kind: CelebrationKind,
  title: string,
  subtitle?: string,
  big = false,
) {
  useCelebration.getState().push({ kind, title, subtitle, big });
}

function isToday(value: string): boolean {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.toDateString() === new Date().toDateString();
}

function habitDoneToday(habit: { completedDates?: string[] }): boolean {
  return (habit.completedDates ?? []).some(isToday);
}

/** One-shot per-day guard so an "all done" overlay does not repeat. */
function claimOnce(key: string): boolean {
  try {
    const storageKey = `sf-celebrated-${key}-${new Date().toISOString().slice(0, 10)}`;
    if (localStorage.getItem(storageKey)) return false;
    localStorage.setItem(storageKey, "1");
    return true;
  } catch {
    return true;
  }
}

/**
 * Call after a habit check-in or task completion. Shows a small confetti
 * burst, then a bigger celebration when the whole day is done.
 */
export async function celebrateCompletion(
  trigger: "task" | "habit",
  label: string,
) {
  let habits = useHabits.getState().habits;

  // On the Tasks page habits may not be loaded yet; fetch once so the
  // "perfect day" check can see them.
  if (trigger === "task" && habits.length === 0) {
    try {
      await useHabits.getState().fetchHabits();
    } catch {
      // ignore — we simply check tasks only
    }
    habits = useHabits.getState().habits;
  }

  const tasks = useDailyTasks.getState().tasks;
  const hasTasks = tasks.length > 0;
  const hasHabits = habits.length > 0;
  const allTasks = hasTasks && tasks.every((task) => task.completed);
  const allHabits = hasHabits && habits.every(habitDoneToday);

  if (allTasks && allHabits) {
    if (claimOnce("perfect-day")) {
      celebrate(
        "perfect-day",
        "Hooray! Perfect day!",
        "Every task and every habit is done. You showed up today.",
        true,
      );
    } else {
      celebrate("perfect-day", "Perfect day!", label, false);
    }
    return;
  }

  if (allTasks && trigger === "task" && claimOnce("all-tasks")) {
    celebrate(
      "all-tasks",
      "All tasks done!",
      "Everything on today's list is checked off. Great work.",
      true,
    );
    return;
  }

  if (allHabits && trigger === "habit" && claimOnce("all-habits")) {
    celebrate(
      "all-habits",
      "All habits stacked!",
      "Every habit is marked for today. Keep the streak alive.",
      true,
    );
    return;
  }

  celebrate(
    trigger === "task" ? "task" : "habit",
    trigger === "task" ? "Task done!" : "Habit stacked!",
    label,
    false,
  );
}
