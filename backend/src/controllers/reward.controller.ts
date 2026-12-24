import { Request, Response } from "express";
import * as rewardsService from "../services/rewards.service";

const userIdOf = (req: Request): string | null =>
  req.user?._id ? String(req.user._id) : null;

const handleError = (res: Response, error: unknown, fallback: string): void => {
  const message = error instanceof Error ? error.message : fallback;
  const status =
    message === "User not found"
      ? 404
      : message.includes("not found")
        ? 404
        : /not enough|already|only owned|can no longer|cannot exceed|must be|required/i.test(
              message
            )
          ? 400
          : 500;
  if (status >= 500) {
    console.error(`${fallback}:`, error);
  }
  res.status(status).json({ message });
};

export const getShop = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const shop = await rewardsService.buildShopState(userId);
    res.status(200).json(shop);
  } catch (error) {
    handleError(res, error, "Failed to load reward shop");
  }
};

export const getClaimableRewards = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const rewards = await rewardsService.getClaimableRewards(userId);
    res.status(200).json({ rewards });
  } catch (error) {
    handleError(res, error, "Failed to load claimable rewards");
  }
};

export const claimReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const { rewardId } = req.params;
    if (!rewardId) {
      res.status(400).json({ message: "Reward ID is required" });
      return;
    }
    const result = await rewardsService.claimRewardForUser(userId, rewardId);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to claim reward");
  }
};

export const equipReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const { rewardId } = req.params;
    if (!rewardId) {
      res.status(400).json({ message: "Reward ID is required" });
      return;
    }
    const result = await rewardsService.equipRewardForUser(userId, rewardId);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to equip reward");
  }
};

export const unequipReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const { rewardId } = req.params;
    if (!rewardId) {
      res.status(400).json({ message: "Reward ID is required" });
      return;
    }
    const result = await rewardsService.unequipRewardForUser(userId, rewardId);
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to unequip reward");
  }
};

export const createCustomReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const result = await rewardsService.createCustomRewardForUser(userId, req.body);
    res.status(201).json(result);
  } catch (error) {
    handleError(res, error, "Failed to create real-life reward");
  }
};

export const updateCustomReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const result = await rewardsService.updateCustomRewardForUser(
      userId,
      req.params['customId'] as string,
      req.body
    );
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to update real-life reward");
  }
};

export const deleteCustomReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const result = await rewardsService.deleteCustomRewardForUser(
      userId,
      req.params['customId'] as string
    );
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to delete real-life reward");
  }
};

export const redeemCustomReward = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = userIdOf(req);
    if (!userId) {
      res.status(401).json({ message: "Unauthorized" });
      return;
    }
    const result = await rewardsService.redeemCustomRewardForUser(
      userId,
      req.params['customId'] as string
    );
    res.status(200).json(result);
  } catch (error) {
    handleError(res, error, "Failed to redeem real-life reward");
  }
};
