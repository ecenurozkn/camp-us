// Centralized security, validation, time-rule, and storage resilience utilities

export const DEFAULT_ABU_URL = 'https://ankarabilim.edu.tr';

/**
 * Strips control characters and normalizes user text input with a strict length cap.
 */
export function sanitizeText(value, maxLen = 400) {
  if (typeof value !== 'string') return '';
  const cleaned = value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, Math.max(1, maxLen));
}

/**
 * Strict URL sanitizer allowing only http: and https: protocols.
 * Blocks javascript:, data:, vbscript:, file:, and malformed URLs.
 */
export function sanitizeHttpUrl(url, fallback = DEFAULT_ABU_URL) {
  if (typeof url !== 'string' || !url.trim()) return fallback;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

/**
 * Validates an email address before using it in mailto: hrefs.
 */
export function sanitizeEmail(email) {
  if (typeof email !== 'string') return '';
  const cleaned = email.trim().toLowerCase();
  if (cleaned.length > 120) return '';
  const safeEmailRe = /^[a-z0-9._%+-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
  return safeEmailRe.test(cleaned) ? cleaned : '';
}

/**
 * Strict Ankara Bilim Üniversitesi student/staff e-mail validation.
 * Rejects consecutive dots, invalid labels, and non-ABÜ domains.
 */
export function validateAbuEmail(rawEmail) {
  if (typeof rawEmail !== 'string') return false;
  const cleaned = rawEmail.trim().toLowerCase();
  if (!cleaned || cleaned.length > 120 || cleaned.includes('..')) return false;
  const abuEmailRe =
    /^[a-z0-9](?:[a-z0-9._%+-]{0,62}[a-z0-9])?@(?:ogrenci\.)?ankarabilim\.edu\.tr$/i;
  return abuEmailRe.test(cleaned);
}

/**
 * Checks whether a student holds a recognized club leadership or representative badge.
 */
export function hasClubOfficerRole(user) {
  if (!user || !Array.isArray(user.titleBadges)) return false;
  return user.titleBadges.some(
    (badge) =>
      typeof badge === 'string' &&
      /(başkan|koordinatör|yönetici|ekibi|temsilci|lider|kurucu)/i.test(badge)
  );
}

/**
 * Determines whether the given local time falls inside ABÜ's 11:40 - 12:20 lunch break.
 */
export function isCurrentlyLunchBreak(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return false;
  const mins = date.getHours() * 60 + date.getMinutes();
  return mins >= 11 * 60 + 40 && mins < 12 * 60 + 20;
}

/**
 * Resilient localStorage loader with JSON parsing + runtime schema validation.
 * Automatically clears corrupted or wrong-typed entries instead of crashing React.
 */
export function loadSafeStorage(key, fallback, validator) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    const parsed = JSON.parse(raw);
    if (typeof validator === 'function' && !validator(parsed)) {
      localStorage.removeItem(key);
      return fallback;
    }
    return parsed;
  } catch {
    try {
      localStorage.removeItem(key);
    } catch {}
    return fallback;
  }
}
