/**
 * Shared validation helpers for Seva Booking & Education Trust Donation forms
 * and server-side Razorpay order/verification API routes.
 */

export const PERSON_NAME_START_REGEX =
  /^[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1]/;

export const PERSON_NAME_ALLOWED_REGEX =
  /^[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1][A-Za-z\u0C80-\u0CE5\u0CF0-\u0CFF\u200C\u200D\s.']*$/;

export const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
export const INDIAN_MOBILE_REGEX = /^[6-9]\d{9}$/;
export const INDIAN_PINCODE_REGEX = /^[1-9][0-9]{5}$/;

export const LETTER_REGEX = /[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1]/;
export const LETTER_GLOBAL_REGEX =
  /[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1]/g;

export const MIN_TRUST_DONATION = 101;
export const MAX_TRUST_DONATION = 500000;

export function isValidPersonName(value: string): boolean {
  const trimmed = value.trim();
  const nonSpaceLength = trimmed.replace(/\s+/g, "").length;
  return nonSpaceLength >= 2 && PERSON_NAME_ALLOWED_REGEX.test(trimmed);
}

export function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export function sanitizeIndianMobile(raw: string): string {
  let digits = raw.replace(/\D/g, "");
  while (digits.length > 10 && digits.startsWith("91")) {
    digits = digits.slice(2);
  }
  while (digits.length > 10 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
}

export function sanitizePincode(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 6);
}

export function isValidStreet(value: string): boolean {
  const trimmed = value.trim();
  const nonSpaceLength = trimmed.replace(/\s+/g, "").length;
  return nonSpaceLength >= 3 && LETTER_REGEX.test(trimmed);
}

export function isValidPlaceName(value: string): boolean {
  const trimmed = value.trim();
  const letters = trimmed.match(LETTER_GLOBAL_REGEX) || [];
  return letters.length >= 2;
}

export function isValidTrustAmount(value: string | number): boolean {
  const raw = String(value).trim();
  if (!/^\d+$/.test(raw)) {
    return false;
  }
  const num = Number(raw);
  return (
    Number.isInteger(num) &&
    num >= MIN_TRUST_DONATION &&
    num <= MAX_TRUST_DONATION
  );
}

export function getIstTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

export function focusFirstInvalidElement(elementId: string | null): void {
  if (!elementId || typeof document === "undefined") return;
  const target = document.getElementById(elementId);
  if (!target) return;
  target.scrollIntoView({ behavior: "smooth", block: "center" });
  target.focus({ preventScroll: true });
}
