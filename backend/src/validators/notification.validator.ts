import Joi from 'joi';

/** Body for updating notification preferences. All keys are optional booleans. */
export const updateNotificationPreferencesSchema = Joi.object({
  habitReminders: Joi.boolean().strict(),
  goalReminders: Joi.boolean().strict(),
  milestoneReminders: Joi.boolean().strict(),
  streakReminders: Joi.boolean().strict(),
  gamificationNotifications: Joi.boolean().strict(),
  weeklyReports: Joi.boolean().strict(),
}).min(1).messages({
  'object.min': 'Provide at least one notification preference',
  'boolean.base': 'Notification preferences must be true or false',
});
