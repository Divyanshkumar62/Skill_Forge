import API from "../lib/api";
import type {
  CustomRewardInput,
  RewardShop,
  RewardShopResponse,
} from "../features/rewards/types";

export const getRewardShop = async (): Promise<RewardShop> => {
  const response = await API.get<RewardShop>("/rewards");
  return response.data;
};

export const claimReward = async (rewardId: string) => {
  const response = await API.post<RewardShopResponse>(
    `/rewards/${encodeURIComponent(rewardId)}/claim`,
  );
  return response.data;
};

export const equipReward = async (rewardId: string) => {
  const response = await API.post<RewardShopResponse>(
    `/rewards/${encodeURIComponent(rewardId)}/equip`,
  );
  return response.data;
};

export const unequipReward = async (rewardId: string) => {
  const response = await API.post<RewardShopResponse>(
    `/rewards/${encodeURIComponent(rewardId)}/unequip`,
  );
  return response.data;
};

export const createCustomReward = async (data: CustomRewardInput) => {
  const response = await API.post<RewardShopResponse>("/rewards/custom", data);
  return response.data;
};

export const updateCustomReward = async (
  customId: string,
  data: CustomRewardInput,
) => {
  const response = await API.put<RewardShopResponse>(
    `/rewards/custom/${encodeURIComponent(customId)}`,
    data,
  );
  return response.data;
};

export const deleteCustomReward = async (customId: string) => {
  const response = await API.delete<RewardShopResponse>(
    `/rewards/custom/${encodeURIComponent(customId)}`,
  );
  return response.data;
};

export const redeemCustomReward = async (customId: string) => {
  const response = await API.post<RewardShopResponse>(
    `/rewards/custom/${encodeURIComponent(customId)}/redeem`,
  );
  return response.data;
};
