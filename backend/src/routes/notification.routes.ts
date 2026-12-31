import { Router } from "express";
import {
  getNotifications,
  markNotificationAsRead,
  deleteNotification,
  getNotificationPreferences,
  updateNotificationPreferences,
} from "../controllers/notification.controller";
import { protect } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validation.middleware";
import { updateNotificationPreferencesSchema } from "../validators/notification.validator";

const router: Router = Router();

router.get("/preferences", protect, getNotificationPreferences);
router.put(
  "/preferences",
  protect,
  validate({ body: updateNotificationPreferencesSchema }),
  updateNotificationPreferences
);
router.get("/", protect, getNotifications);
router.patch("/:id/read", protect, markNotificationAsRead);
router.delete("/:id", protect, deleteNotification);

export default router;
