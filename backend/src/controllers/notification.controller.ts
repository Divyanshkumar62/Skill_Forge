import { Request, Response } from "express";
import { Notification } from "../models/notification.model";
import User from "../models/user.model";
import {
  getUserNotificationPreferences,
  NOTIFICATION_PREFERENCE_KEYS,
  type NotificationPreferenceKey,
} from "../utils/notify";
import mongoose from "mongoose";

export const getNotificationPreferences = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    const preferences = await getUserNotificationPreferences(userId);
    res.status(200).json(preferences);
  } catch (error) {
    console.error("Error fetching notification preferences:", error);
    res.status(500).json({ error: "Failed to fetch notification preferences" });
  }
};

export const updateNotificationPreferences = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }
    const body = (req.body ?? {}) as Record<string, unknown>;
    const current = await getUserNotificationPreferences(userId);
    const next: Record<NotificationPreferenceKey, boolean> = { ...current };
    for (const key of NOTIFICATION_PREFERENCE_KEYS) {
      if (typeof body[key] === "boolean") {
        next[key] = body[key] as boolean;
      }
    }

    const updated = await User.findByIdAndUpdate(
      userId,
      { $set: { notificationPreferences: next } },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updated) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.status(200).json(next);
  } catch (error) {
    console.error("Error updating notification preferences:", error);
    res.status(500).json({ error: "Failed to update notification preferences" });
  }
};

export const getNotifications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }

    // console.log("userid--->", userId);
    // console.log("req.user--->", req.user);
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      res.status(400).json({ error: "Invalid user ID format" });
      return;
    }

    console.log("Fetching notifications for user:", userId);
    const notifications = await Notification.find({ user: userId })
      .sort({ createdAt: -1, _id: -1 })
      .limit(10)
      .lean();

    console.log(
      `Found ${notifications.length} notifications for user ${userId}`
    );
    res.status(200).json(notifications);
  } catch (error) {
    console.error("Error fetching notifications:", error);
    res.status(500).json({ error: "Failed to fetch notifications" });
  }
};

export const markNotificationAsRead = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user || !req.user._id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }

    const { id } = req.params;
    const userId = req.user._id;

    if (
      !mongoose.Types.ObjectId.isValid(id as string) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      res.status(400).json({ error: "Invalid ID format" });
      return;
    }

    const notification = await Notification.findOneAndUpdate(
      { _id: id, user: userId },
      { read: true },
      { new: true }
    );

    if (!notification) {
      res.status(404).json({ error: "Notification not found" });
      return;
    }

    res.status(200).json(notification);
  } catch (error) {
    console.error("Error marking notification as read:", error);
    res.status(500).json({ error: "Failed to mark notification as read" });
  }
};

export const deleteNotification = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user || !req.user._id) {
      res.status(401).json({ error: "User not authenticated" });
      return;
    }

    const { id } = req.params;
    const userId = req.user._id;

    if (
      !mongoose.Types.ObjectId.isValid(id as string) ||
      !mongoose.Types.ObjectId.isValid(userId)
    ) {
      res.status(400).json({ error: "Invalid ID format" });
      return;
    }

    const notification = await Notification.findOneAndDelete({
      _id: id,
      user: userId,
    });

    if (!notification) {
      res.status(404).json({ error: "Notification not found" });
      return;
    }

    res.status(200).json({ message: "Notification deleted successfully" });
  } catch (error) {
    console.error("Error deleting notification:", error);
    res.status(500).json({ error: "Failed to delete notification" });
  }
};
