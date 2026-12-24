import { create } from "zustand";
import type { AxiosError } from "axios";
import {
  claimReward as claimRewardRequest,
  createCustomReward as createCustomRewardRequest,
  deleteCustomReward as deleteCustomRewardRequest,
  equipReward as equipRewardRequest,
  getRewardShop,
  redeemCustomReward as redeemCustomRewardRequest,
  unequipReward as unequipRewardRequest,
  updateCustomReward as updateCustomRewardRequest,
} from "../../services/rewards";
import { useGamification } from "../gamification/store";
import type {
  CustomRewardInput,
  RewardShop,
  RewardShopResponse,
} from "./types";

export interface RewardActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

interface RewardsState {
  shop: RewardShop | null;
  loading: boolean;
  error: string | null;
  /** Identifies the card/row currently sending a request. */
  pendingAction: string | null;
  fetchShop: () => Promise<void>;
  claimReward: (rewardId: string) => Promise<RewardActionResult>;
  equipReward: (rewardId: string) => Promise<RewardActionResult>;
  unequipReward: (rewardId: string) => Promise<RewardActionResult>;
  createCustomReward: (data: CustomRewardInput) => Promise<RewardActionResult>;
  updateCustomReward: (
    customId: string,
    data: CustomRewardInput,
  ) => Promise<RewardActionResult>;
  deleteCustomReward: (customId: string) => Promise<RewardActionResult>;
  redeemCustomReward: (customId: string) => Promise<RewardActionResult>;
}

function getErrorMessage(error: unknown, fallback: string): string {
  const axiosError = error as AxiosError<{ message?: string }>;
  return (
    axiosError?.response?.data?.message ||
    (error instanceof Error && error.message) ||
    fallback
  );
}

function syncGamificationFromShop(shop: RewardShop) {
  useGamification.getState().setCoins(shop.balance.coins);
}

export const useRewards = create<RewardsState>((set) => {
  const applyResponse = (response: RewardShopResponse) => {
    set({ shop: response.shop, error: null });
    syncGamificationFromShop(response.shop);
  };

  const runMutation = async (
    pendingKey: string,
    request: () => Promise<RewardShopResponse>,
    fallbackError: string,
  ): Promise<RewardActionResult> => {
    set({ pendingAction: pendingKey, error: null });
    try {
      const response = await request();
      applyResponse(response);
      return { ok: true, message: response.message };
    } catch (error) {
      const message = getErrorMessage(error, fallbackError);
      set({ error: message });
      return { ok: false, error: message };
    } finally {
      set({ pendingAction: null });
    }
  };

  return {
    shop: null,
    loading: false,
    error: null,
    pendingAction: null,

    fetchShop: async () => {
      set({ loading: true, error: null });
      try {
        const shop = await getRewardShop();
        set({ shop, loading: false, error: null });
        syncGamificationFromShop(shop);
      } catch (error) {
        set({
          loading: false,
          error: getErrorMessage(error, "Failed to load the reward shop"),
        });
      }
    },

    claimReward: (rewardId) =>
      runMutation(`claim:${rewardId}`, () => claimRewardRequest(rewardId), "Couldn't claim reward"),

    equipReward: (rewardId) =>
      runMutation(`equip:${rewardId}`, () => equipRewardRequest(rewardId), "Couldn't equip reward"),

    unequipReward: (rewardId) =>
      runMutation(`unequip:${rewardId}`, () => unequipRewardRequest(rewardId), "Couldn't unequip reward"),

    createCustomReward: (data) =>
      runMutation("custom:create", () => createCustomRewardRequest(data), "Couldn't create real-life reward"),

    updateCustomReward: (customId, data) =>
      runMutation(`custom:update:${customId}`, () => updateCustomRewardRequest(customId, data), "Couldn't update real-life reward"),

    deleteCustomReward: (customId) =>
      runMutation(`custom:delete:${customId}`, () => deleteCustomRewardRequest(customId), "Couldn't delete real-life reward"),

    redeemCustomReward: (customId) =>
      runMutation(`custom:redeem:${customId}`, () => redeemCustomRewardRequest(customId), "Couldn't redeem real-life reward"),
  };
});

/** Look up the equipped cosmetic catalog entry for a given slot. */
export function getEquippedItem(
  shop: RewardShop | null,
  slot: keyof RewardShop["equipped"],
) {
  if (!shop) return null;
  const slug = shop.equipped[slot];
  if (!slug) return null;
  return shop.catalog.find((item) => item.slug === slug) ?? null;
}
