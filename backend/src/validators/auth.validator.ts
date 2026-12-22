import Joi from 'joi';
import {
  AVATAR_ACCENTS,
  PROFILE_LIMITS,
  PROFILE_NAME_PATTERN,
  PROFILE_TIMEZONES,
  normalizeWebsite,
} from '../utils/profile';

// Password validation schema - enforce strong passwords
const passwordSchema = Joi.string()
  .min(8)
  .max(128)
  .pattern(new RegExp('^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]'))
  .required()
  .messages({
    'string.pattern.base': 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
    'string.min': 'Password must be at least 8 characters long',
    'string.max': 'Password must be less than 128 characters',
  });

// User registration validation
export const registerSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s]+$/)
    .required()
    .messages({
      'string.pattern.base': 'Name can only contain letters and spaces',
      'string.min': 'Name must be at least 2 characters long',
      'string.max': 'Name must be less than 50 characters',
    }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .trim()
    .lowercase()
    .max(255)
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
      'string.max': 'Email must be less than 255 characters',
    }),
  password: passwordSchema,
});

// User login validation
export const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .trim()
    .lowercase()
    .required()
    .messages({
      'string.email': 'Please provide a valid email address',
    }),
  password: Joi.string()
    .required()
    .messages({
      'any.required': 'Password is required',
    }),
});

// Profile create / update validation
export const updateProfileSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(PROFILE_LIMITS.nameMin)
    .max(PROFILE_LIMITS.nameMax)
    .pattern(PROFILE_NAME_PATTERN)
    .required()
    .messages({
      'string.pattern.base':
        'Name can only contain letters, spaces, apostrophes, hyphens, and periods',
      'string.min': `Name must be at least ${PROFILE_LIMITS.nameMin} characters long`,
      'string.max': `Name must be ${PROFILE_LIMITS.nameMax} characters or fewer`,
      'string.empty': 'Name is required',
      'any.required': 'Name is required',
    }),
  headline: Joi.string()
    .trim()
    .allow('')
    .max(PROFILE_LIMITS.headlineMax)
    .messages({
      'string.max': `Headline must be ${PROFILE_LIMITS.headlineMax} characters or fewer`,
    }),
  bio: Joi.string()
    .trim()
    .allow('')
    .max(PROFILE_LIMITS.bioMax)
    .messages({
      'string.max': `Bio must be ${PROFILE_LIMITS.bioMax} characters or fewer`,
    }),
  location: Joi.string()
    .trim()
    .allow('')
    .max(PROFILE_LIMITS.locationMax)
    .messages({
      'string.max': `Location must be ${PROFILE_LIMITS.locationMax} characters or fewer`,
    }),
  website: Joi.string()
    .trim()
    .allow('')
    .max(PROFILE_LIMITS.websiteMax)
    .custom((value, helpers) => {
      if (value === '') return value;
      return normalizeWebsite(value) !== null
        ? value
        : helpers.error('string.uri');
    })
    .messages({
      'string.uri': 'Website must be a valid URL, like https://example.com',
      'string.max': `Website must be ${PROFILE_LIMITS.websiteMax} characters or fewer`,
    }),
  timezone: Joi.string()
    .valid(...PROFILE_TIMEZONES)
    .required()
    .messages({
      'any.only': 'Choose a valid timezone',
      'any.required': 'Timezone is required',
    }),
  avatarAccent: Joi.string()
    .valid(...AVATAR_ACCENTS)
    .required()
    .messages({
      'any.only': 'Choose a valid avatar color',
      'any.required': 'Avatar color is required',
    }),
});

// Password change validation
export const changePasswordSchema = Joi.object({
  currentPassword: Joi.string()
    .min(1)
    .max(128)
    .required()
    .messages({
      'string.empty': 'Current password is required',
      'any.required': 'Current password is required',
    }),
  newPassword: passwordSchema,
});