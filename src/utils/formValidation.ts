/**
 * Shared validation helpers for Seva Booking & Education Trust Donation forms
 * and server-side Razorpay order/verification/receipt API routes.
 */

export const PERSON_NAME_START_REGEX =
  /^[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1]/;

export const PERSON_NAME_ALLOWED_REGEX =
  /^[A-Za-z\u0C85-\u0CB9\u0CDE\u0CE0-\u0CE1][A-Za-z\u0C80-\u0CE5\u0CF0-\u0CFF\u200C\u200D\s.']*$/;

export const EMAIL_SYNTAX_REGEX =
  /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export const ALLOWED_EMAIL_DOMAINS = [
  "gmail.com",
  "yahoo.com",
  "yahoo.co.in",
  "yahoo.in",
  "outlook.com",
  "hotmail.com",
  "live.com",
] as const;

const ALLOWED_EMAIL_DOMAINS_SET = new Set<string>(ALLOWED_EMAIL_DOMAINS);

export const EMAIL_DOMAIN_TYPO_SUGGESTIONS: Record<string, string> = {
  // Gmail misspellings & incomplete domains
  "gamil.com": "gmail.com",
  "gmial.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.con": "gmail.com",
  "gmail.in": "gmail.com",
  "gmail.co.in": "gmail.com",
  gmail: "gmail.com",
  // Yahoo misspellings & incomplete domains
  "yaho.com": "yahoo.com",
  "yahooo.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yahho.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "yahoo.cm": "yahoo.com",
  "yahoo.con": "yahoo.com",
  "yaho.in": "yahoo.in",
  "yaho.co.in": "yahoo.co.in",
  yahoo: "yahoo.com",
  // Outlook / Hotmail / Live misspellings & incomplete domains
  "outlok.com": "outlook.com",
  "outllok.com": "outlook.com",
  "outook.com": "outlook.com",
  "outlook.co": "outlook.com",
  "outlook.cm": "outlook.com",
  "outlook.con": "outlook.com",
  outlook: "outlook.com",
  "hotmal.com": "hotmail.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "hotmail.cm": "hotmail.com",
  "hotmail.con": "hotmail.com",
  hotmail: "hotmail.com",
  "live.co": "live.com",
  "live.cm": "live.com",
  "live.con": "live.com",
  live: "live.com",
};

export const DEFAULT_EMAIL_ERROR_EN =
  "Please enter a valid Gmail, Yahoo, or Outlook address (e.g., name@gmail.com) so your receipt delivers properly.";

export const DEFAULT_EMAIL_ERROR_KN =
  "ನಿಮ್ಮ ರಸೀದಿ ಸರಿಯಾಗಿ ತಲುಪಲು ಮಾನ್ಯ Gmail, Yahoo, ಅಥವಾ Outlook ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com).";

export interface EmailValidationResult {
  valid: boolean;
  suggestedDomain?: string;
  errorEn?: string;
  errorKn?: string;
}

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

export function validateDevoteeEmail(rawValue: string): EmailValidationResult {
  const normalized = normalizeEmail(String(rawValue ?? ""));
  if (!normalized || normalized.length > 160 || /[\r\n\0\s]/.test(normalized)) {
    return {
      valid: false,
      errorEn: DEFAULT_EMAIL_ERROR_EN,
      errorKn: DEFAULT_EMAIL_ERROR_KN,
    };
  }

  const parts = normalized.split("@");
  if (parts.length !== 2 || !/^[A-Za-z0-9._%+-]+$/.test(parts[0])) {
    return {
      valid: false,
      errorEn: DEFAULT_EMAIL_ERROR_EN,
      errorKn: DEFAULT_EMAIL_ERROR_KN,
    };
  }

  const rawDomain = parts[1];
  const lookupDomain = rawDomain.replace(/\.+$/, "");
  const suggestedDomain =
    EMAIL_DOMAIN_TYPO_SUGGESTIONS[rawDomain] ??
    (rawDomain !== lookupDomain
      ? EMAIL_DOMAIN_TYPO_SUGGESTIONS[lookupDomain]
      : undefined);

  if (suggestedDomain) {
    return {
      valid: false,
      suggestedDomain,
      errorEn: `Did you mean @${suggestedDomain}? Please enter a valid Gmail, Yahoo, or Outlook address (e.g., name@gmail.com).`,
      errorKn: `ನೀವು @${suggestedDomain} ಎಂದು ನಮೂದಿಸಲು ಬಯಸಿದ್ದೀರಾ? ದಯವಿಟ್ಟು ಮಾನ್ಯ Gmail, Yahoo, ಅಥವಾ Outlook ವಿಳಾಸವನ್ನು ನಮೂದಿಸಿ (ಉದಾ: name@gmail.com).`,
    };
  }

  if (
    !EMAIL_SYNTAX_REGEX.test(normalized) ||
    !ALLOWED_EMAIL_DOMAINS_SET.has(rawDomain)
  ) {
    return {
      valid: false,
      errorEn: DEFAULT_EMAIL_ERROR_EN,
      errorKn: DEFAULT_EMAIL_ERROR_KN,
    };
  }

  return { valid: true };
}

export function isValidDevoteeEmail(rawValue: string): boolean {
  return validateDevoteeEmail(rawValue).valid;
}

export function getDevoteeEmailError(
  rawValue: string,
  t: (en: string, kn: string) => string
): string | undefined {
  const result = validateDevoteeEmail(rawValue);
  if (result.valid) return undefined;
  return t(
    result.errorEn || DEFAULT_EMAIL_ERROR_EN,
    result.errorKn || DEFAULT_EMAIL_ERROR_KN
  );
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
