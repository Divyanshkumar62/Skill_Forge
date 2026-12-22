/**
 * Shared profile metadata + normalization for the API and validators.
 * Mirrored on the frontend in frontend/src/lib/profile.ts.
 */

export const AVATAR_ACCENTS = [
  'violet',
  'azure',
  'gold',
  'rose',
  'emerald',
] as const;

export type AvatarAccent = (typeof AVATAR_ACCENTS)[number];

export const PROFILE_TIMEZONES = [
  'UTC',
  'America/Los_Angeles',
  'America/Denver',
  'America/Chicago',
  'America/New_York',
  'America/Toronto',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Berlin',
  'Europe/Paris',
  'Europe/Madrid',
  'Africa/Lagos',
  'Africa/Johannesburg',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Shanghai',
  'Asia/Tokyo',
  'Australia/Sydney',
] as const;

export type ProfileTimezone = (typeof PROFILE_TIMEZONES)[number];

export const PROFILE_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  headlineMax: 80,
  bioMax: 400,
  locationMax: 80,
  websiteMax: 200,
} as const;

export const PROFILE_NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]*$/u;

export interface NormalizedUserProfile {
  headline: string;
  bio: string;
  location: string;
  website: string;
  timezone: ProfileTimezone | string;
  avatarAccent: AvatarAccent;
  createdAt: string | null;
  updatedAt: string | null;
}

export function isAvatarAccent(value: unknown): value is AvatarAccent {
  return (
    typeof value === 'string' &&
    (AVATAR_ACCENTS as readonly string[]).includes(value)
  );
}

export function isProfileTimezone(value: unknown): value is ProfileTimezone {
  return (
    typeof value === 'string' &&
    (PROFILE_TIMEZONES as readonly string[]).includes(value)
  );
}

function toIsoString(value: unknown): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

/** Fill missing legacy fields with safe defaults and ISO timestamps. */
export function normalizeUserProfile(raw: any): NormalizedUserProfile {
  const profile = raw && typeof raw === 'object' ? raw : {};
  return {
    headline: typeof profile.headline === 'string' ? profile.headline : '',
    bio: typeof profile.bio === 'string' ? profile.bio : '',
    location: typeof profile.location === 'string' ? profile.location : '',
    website: typeof profile.website === 'string' ? profile.website : '',
    timezone: isProfileTimezone(profile.timezone) ? profile.timezone : 'UTC',
    avatarAccent: isAvatarAccent(profile.avatarAccent)
      ? profile.avatarAccent
      : 'violet',
    createdAt: toIsoString(profile.createdAt),
    updatedAt: toIsoString(profile.updatedAt),
  };
}

/**
 * Accept "example.com" or "https://example.com/path" and return an https URL.
 * Returns '' for an empty value and null for anything invalid.
 */
export function normalizeWebsite(raw: unknown): string | null {
  const value = typeof raw === 'string' ? raw.trim() : '';
  if (!value) return '';
  if (value.length > PROFILE_LIMITS.websiteMax) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}
