import { create } from "zustand";
import type { Habit, CreateHabitData, UpdateHabitData } from "./types";
import { getHabits, createHabit, updateHabit, deleteHabit, completeHabit as completeHabitApi } from "./api";

export interface HabitActionResult {
  ok: boolean;
  error?: string;
}

interface HabitsState {
  habits: Habit[];
  loading: boolean;
  error: string | null;
  fetchHabits: () => Promise<void>;
  createHabit: (data: CreateHabitData) => Promise<HabitActionResult>;
  updateHabit: (id: string, data: UpdateHabitData) => Promise<HabitActionResult>;
  deleteHabit: (id: string) => Promise<HabitActionResult>;
  completeHabit: (id: string) => Promise<HabitActionResult>;
  clearError: () => void;
}

const normalizeHabit = (habit: Habit): Habit => ({
  ...habit,
  streakCount: habit.streakCount || 0,
  xpReward: habit.xpReward || 10,
  completedDates: habit.completedDates || [],
  daysOfWeek: habit.daysOfWeek || [],
  pinned: Boolean(habit.pinned),
});

export const useHabits = create<HabitsState>((set, get) => ({
  habits: [],
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  fetchHabits: async () => {
    set({ loading: true, error: null });
    try {
      const result = await getHabits();
      if (result.success && result.data) {
        // Ensure we have an array and each habit has default values
        const habits = Array.isArray(result.data)
          ? result.data.map((habit: any) => normalizeHabit(habit))
          : [];
        set({ habits, loading: false });
      } else {
        set({ error: result.error || "Failed to fetch habits", loading: false });
      }
    } catch (error: any) {
      set({
        error: error?.message || "Failed to fetch habits",
        loading: false,
        habits: []
      });
    }
  },

  createHabit: async (data: CreateHabitData) => {
    set({ loading: true, error: null });
    try {
      const result = await createHabit(data);
      if (result.success && result.data) {
        const { habits } = get();
        set({ habits: [...habits, normalizeHabit(result.data as Habit)], loading: false });
        return { ok: true };
      }
      const error = result.error || "Failed to create habit";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error: any) {
      const message = error?.message || "Failed to create habit";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  updateHabit: async (id: string, data: UpdateHabitData) => {
    set({ loading: true, error: null });
    try {
      const result = await updateHabit(id, data);
      if (result.success && result.data) {
        const { habits } = get();
        set({
          habits: habits.map(h => h._id === id ? normalizeHabit(result.data as Habit) : h),
          loading: false
        });
        return { ok: true };
      }
      const error = result.error || "Failed to update habit";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error: any) {
      const message = error?.message || "Failed to update habit";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  deleteHabit: async (id: string) => {
    set({ loading: true, error: null });
    try {
      const result = await deleteHabit(id);
      if (result.success) {
        const { habits } = get();
        set({ habits: habits.filter(h => h._id !== id), loading: false });
        return { ok: true };
      }
      const error = result.error || "Failed to delete habit";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error: any) {
      const message = error?.message || "Failed to delete habit";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  completeHabit: async (id: string) => {
    set({ loading: true, error: null });
    try {
      // Get client's timezone
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

      const result = await completeHabitApi(id, timezone);
      if (result.success && result.data) {
        const { habits } = get();
        set({
          habits: habits.map(h => h._id === id ? normalizeHabit(result.data as Habit) : h),
          loading: false
        });
        return { ok: true };
      }
      const error = result.error || "Failed to complete habit";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error: any) {
      const message = error?.message || "Failed to complete habit";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  }
}));
