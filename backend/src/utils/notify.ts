import { Notification, NotificationType } from '../models/notification.model';
import User from '../models/user.model';


/** Notifications are a rolling feed of the latest 10 items. */
export const MAX_NOTIFICATIONS = 10;

export type NotificationPreferenceKey =
    | 'habitReminders'
    | 'goalReminders'
    | 'milestoneReminders'
    | 'streakReminders'
    | 'gamificationNotifications'
    | 'weeklyReports';

export const NOTIFICATION_PREFERENCE_KEYS: NotificationPreferenceKey[] = [
    'habitReminders',
    'goalReminders',
    'milestoneReminders',
    'streakReminders',
    'gamificationNotifications',
    'weeklyReports',
];

export const DEFAULT_NOTIFICATION_PREFERENCES: Record<NotificationPreferenceKey, boolean> = {
    habitReminders: true,
    goalReminders: true,
    milestoneReminders: true,
    streakReminders: true,
    gamificationNotifications: true,
    weeklyReports: true,
};

/** Returns the user's notification preferences with defaults filled in. */
export const getUserNotificationPreferences = async (
    userId: string
): Promise<Record<NotificationPreferenceKey, boolean>> => {
    try {
        const user = await User.findById(userId).select('notificationPreferences').lean();
        const stored = (user as any)?.notificationPreferences ?? {};
        const result = { ...DEFAULT_NOTIFICATION_PREFERENCES };
        for (const key of NOTIFICATION_PREFERENCE_KEYS) {
            if (typeof stored[key] === 'boolean') result[key] = stored[key];
        }
        return result;
    } catch (err) {
        console.error('Error reading notification preferences:', err);
        return { ...DEFAULT_NOTIFICATION_PREFERENCES };
    }
};

/** True when the user has the matching notification preference turned on. */
const isNotificationAllowed = async (
    userId: string,
    preference?: NotificationPreferenceKey
): Promise<boolean> => {
    if (!preference) return true;
    try {
        const user = await User.findById(userId).select('notificationPreferences').lean();
        const stored = (user as any)?.notificationPreferences ?? {};
        const value = stored[preference];
        return value !== false;
    } catch (err) {
        console.error('Error checking notification preferences:', err);
        return true;
    }
};

const trimNotifications = async (userId: string) => {
    try {
        const overflow = await Notification.find({ user: userId })
            .sort({ createdAt: -1, _id: -1 })
            .skip(MAX_NOTIFICATIONS)
            .select('_id')
            .lean();

        if (overflow.length > 0) {
            await Notification.deleteMany({
                _id: { $in: overflow.map((item) => item._id) },
            });
        }
    } catch (err) {
        console.error("Error trimming notifications:", err);
    }
};

/**
 * Creates an in-app notification. When `preference` is given, the user's
 * notification preference for that category is checked first.
 */
export const createNotification = async (
    userId: string,
    message: string,
    type: NotificationType = "tip",
    preference?: NotificationPreferenceKey
) => {
    try {
        if (!(await isNotificationAllowed(userId, preference))) {
            console.log(`Notification skipped by preference (${preference}) for user ${userId}`);
            return null;
        }
        const notification = await Notification.create({
            user: userId,
            message,
            type
        });
        await trimNotifications(userId);
        console.log(`In-app notification created for user ${userId}: ${message}`);
        return notification;
    } catch (err) {
        console.error("Error creating notification:", err)
        throw new Error("Failed to create notification")
    }
}

// Enhanced notification function that supports both email and in-app
export const createEnhancedNotification = async (
    userId: string,
    message: string,
    type: NotificationType = "tip",
    options: {
        includeEmail?: boolean;
        emailSubject?: string;
        priority?: 'low' | 'normal' | 'high';
        preference?: NotificationPreferenceKey | undefined;
    } = {}
) => {
    try {
        if (!(await isNotificationAllowed(userId, options.preference))) {
            console.log(`Notification skipped by preference (${options.preference}) for user ${userId}`);
            return null;
        }

        // Always create in-app notification
        const notification = await Notification.create({
            user: userId,
            message,
            type
        });
        await trimNotifications(userId);

        console.log(`In-app notification created for user ${userId}: ${message}`);

        // Send email if requested
        if (options.includeEmail) {
            try {
                const user = await User.findById(userId).select('email name');
                if (user && user.email) {
                    // Use the existing email service
                    import('../utils/email').then(emailUtils => {
                        emailUtils.sendEmailReminder(
                            user.email,
                            options.emailSubject || `Skill Forge - ${type.charAt(0).toUpperCase() + type.slice(1)} Alert`,
                            message
                        );
                    }).catch(err => {
                        console.error('Failed to send email notification:', err);
                    });
                }
            } catch (emailError) {
                console.error('Error sending email notification:', emailError);
                // Don't fail the whole notification for email issues
            }
        }

        return notification;
    } catch (err) {
        console.error("Error creating enhanced notification:", err)
        throw new Error("Failed to create notification")
    }
}

// Utility to create reminder notification (combines email + in-app)
export const createReminder = async (
    userId: string,
    message: string,
    type: NotificationType = "reminder",
    preference?: NotificationPreferenceKey
) => {
    return await createEnhancedNotification(userId, message, type, {
        includeEmail: true,
        emailSubject: `Skill Forge Reminder`,
        priority: 'normal',
        preference,
    });
}

// Utility to create achievement notification
export const createAchievementNotification = async (userId: string, achievementMessage: string) => {
    return await createEnhancedNotification(userId, achievementMessage, "achievement", {
        includeEmail: true,
        emailSubject: "Achievement Unlocked!",
        priority: 'high',
        preference: 'gamificationNotifications',
    });
}

// Bulk notification helper
export const createBulkNotifications = async (
    userIds: string[],
    message: string,
    type: NotificationType = "tip"
) => {
    const results = [];
    for (const userId of userIds) {
        try {
            const notification = await createNotification(userId, message, type);
            results.push({ userId, success: true, notification });
        } catch (error) {
            console.error(`Failed to notify user ${userId}:`, error);
            results.push({ userId, success: false, error });
        }
    }
    return results;
};
