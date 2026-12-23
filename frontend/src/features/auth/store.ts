import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthResponse, User } from "./types";

interface AuthState {
  user: User | null;
  token: string | null;
  login: (res: AuthResponse) => void;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuth = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      login: (res) => set({ user: res.user, token: res.token }),
      logout: () => set({ user: null, token: null }),
      updateUser: (updates) =>
        set((state) =>
          state.user ? { user: { ...state.user, ...updates } } : {},
        ),
    }),
    {
      name: "auth-storage",
    }
  )
);
