import express from "express";
import * as rewardController from "../controllers/reward.controller";
import { protect } from "../middlewares/auth.middleware";

const router = express.Router();

// Apply authentication middleware to all reward routes
router.use(protect);

// Shop state: balance, catalog, inventory, custom rewards, equipped cosmetics
router.get("/", rewardController.getShop);

// Legacy claimable list (affordable, unowned rewards)
router.get("/claimable", rewardController.getClaimableRewards);

// Real-life / custom rewards
router.get("/custom", rewardController.getShop);
router.post("/custom", rewardController.createCustomReward);
router.put("/custom/:customId", rewardController.updateCustomReward);
router.delete("/custom/:customId", rewardController.deleteCustomReward);
router.post("/custom/:customId/redeem", rewardController.redeemCustomReward);

// Legacy claim alias
router.post("/claim/:rewardId", rewardController.claimReward);

// Cosmetics & perks
router.post("/:rewardId/claim", rewardController.claimReward);
router.post("/:rewardId/equip", rewardController.equipReward);
router.post("/:rewardId/unequip", rewardController.unequipReward);

export default router;
