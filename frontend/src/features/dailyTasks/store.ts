import { create } from "zustand";
import type { DailyTask, CreateTaskData } from "./types";
import { getTasks, getTodayTasks, createTask, updateTask, markTaskComplete, uncompleteTask, deleteTask } from "../../services/dailyTasks";

export interface TaskActionResult {
  ok: boolean;
  error?: string;
}

interface DailyTasksState {
  tasks: DailyTask[];
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  fetchTodayTasks: () => Promise<void>;
  createTask: (data: CreateTaskData) => Promise<TaskActionResult>;
  updateTask: (id: string, data: any) => Promise<TaskActionResult>;
  markTaskComplete: (id: string) => Promise<TaskActionResult>;
  uncompleteTask: (id: string) => Promise<TaskActionResult>;
  deleteTask: (id: string) => Promise<TaskActionResult>;
}

export const useDailyTasks = create<DailyTasksState>((set, get) => ({
  tasks: [],
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const result = await getTasks();
      if (result.success && result.data) {
        set({ tasks: result.data, loading: false });
      } else {
        set({ error: result.error || "Failed to fetch tasks", loading: false });
      }
    } catch (error) {
      set({ error: "Failed to fetch tasks", loading: false });
    }
  },

  fetchTodayTasks: async () => {
    set({ loading: true, error: null });
    try {
      const result = await getTodayTasks();
      if (result.success && result.data) {
        set({ tasks: result.data, loading: false });
      } else {
        set({ error: result.error || "Failed to fetch tasks", loading: false });
      }
    } catch (error) {
      set({ error: "Failed to fetch tasks", loading: false });
    }
  },

  createTask: async (data) => {
    set({ loading: true, error: null });
    try {
      const result = await createTask(data);
      if (result.success && result.data) {
        const { tasks } = get();
        set({ tasks: [...tasks, result.data], loading: false });
        return { ok: true };
      }
      const error = result.error || "Failed to create task";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error) {
      const message = "Failed to create task";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  updateTask: async (id, data) => {
    set({ loading: true, error: null });
    try {
      const result = await updateTask(id, data);
      if (result.success && result.data) {
        const { tasks } = get();
        set({
          tasks: tasks.map(t => t._id === id ? result.data as DailyTask : t),
          loading: false
        });
        return { ok: true };
      }
      const error = result.error || "Failed to update task";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error) {
      const message = "Failed to update task";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  markTaskComplete: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await markTaskComplete(id);
      if (result.success && result.data) {
        const { tasks } = get();
        set({
          tasks: tasks.map(t => t._id === id ? result.data as DailyTask : t),
          loading: false
        });
        return { ok: true };
      }
      const error = result.error || "Failed to update task";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error) {
      const message = "Failed to update task";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  uncompleteTask: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await uncompleteTask(id);
      if (result.success && result.data) {
        const { tasks } = get();
        set({
          tasks: tasks.map(t => t._id === id ? result.data as DailyTask : t),
          loading: false
        });
        return { ok: true };
      }
      const error = result.error || "Failed to reopen task";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error) {
      const message = "Failed to reopen task";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  },

  deleteTask: async (id) => {
    set({ loading: true, error: null });
    try {
      const result = await deleteTask(id);
      if (result.success) {
        const { tasks } = get();
        set({ tasks: tasks.filter(t => t._id !== id), loading: false });
        return { ok: true };
      }
      const error = result.error || "Failed to delete task";
      set({ error, loading: false });
      return { ok: false, error };
    } catch (error) {
      const message = "Failed to delete task";
      set({ error: message, loading: false });
      return { ok: false, error: message };
    }
  }
}));
