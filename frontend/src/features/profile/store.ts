import { create } from "zustand";
import type { AxiosError } from "axios";
import {
  changePassword as changePasswordRequest,
  updateProfile as updateProfileRequest,
} from "../../services/auth";
import { useAuth } from "../auth/store";
import type { AvatarAccent } from "../../lib/profile";

export interface ProfileSaveInput {
  name: string;
  headline: string;
  bio: string;
  location: string;
  website: string;
  timezone: string;
  avatarAccent: AvatarAccent;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface ProfileActionResult {
  ok: boolean;
  error?: string;
}

interface ProfileApiError {
  message?: string;
  errors?: string[];
}

function getErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<ProfileApiError>;
  const data = axiosError?.response?.data;
  return (
    data?.errors?.[0] ||
    data?.message ||
    (error instanceof Error && error.message) ||
    fallback
  );
}

interface ProfileState {
  saving: boolean;
  changingPassword: boolean;
  saveProfile: (input: ProfileSaveInput) => Promise<ProfileActionResult>;
  changePassword: (input: ChangePasswordInput) => Promise<ProfileActionResult>;
}

export const useProfile = create<ProfileState>((set) => ({
  saving: false,
  changingPassword: false,

  saveProfile: async (input) => {
    set({ saving: true });
    try {
      const me = await updateProfileRequest(input);
      const auth = useAuth.getState();
      if (auth.user) {
        auth.updateUser({
          name: me.name,
          email: me.email,
          profile: me.profile ?? null,
          profileComplete:
            me.profileComplete ?? Boolean(me.profile?.createdAt),
          joinedAt: me.joinedAt ?? auth.user.joinedAt ?? null,
        });
      }
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: getErrorMessage(error, "Couldn't save your profile."),
      };
    } finally {
      set({ saving: false });
    }
  },

  changePassword: async (input) => {
    set({ changingPassword: true });
    try {
      await changePasswordRequest(input);
      return { ok: true };
    } catch (error) {
      return {
        ok: false,
        error: getErrorMessage(error, "Couldn't update your password."),
      };
    } finally {
      set({ changingPassword: false });
    }
  },
}));
