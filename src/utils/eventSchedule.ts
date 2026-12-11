export interface ScheduledOccurrence {
  readonly date: string;
  readonly en: string;
  readonly kn: string;
}

export const SCHEDULE_UPDATING_FALLBACK = {
  en: "2028 Panchanga dates updating soon",
  kn: "2028ರ ಪಂಚಾಂಗ ದಿನಾಂಕಗಳನ್ನು ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಕಟಿಸಲಾಗುವುದು",
} as const;

const WEEKDAYS_EN = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

const WEEKDAYS_KN = [
  "ಭಾನುವಾರ",
  "ಸೋಮವಾರ",
  "ಮಂಗಳವಾರ",
  "ಬುಧವಾರ",
  "ಗುರುವಾರ",
  "ಶುಕ್ರವಾರ",
  "ಶನಿವಾರ",
] as const;

/**
 * Pure, deterministic resolver: returns the first scheduled occurrence whose
 * timestamp is still strictly in the future relative to `nowMs`, or `null`
 * once all scheduled dates have passed.
 *
 * Never calls `Date.now()` internally so it remains safe for Next.js 16
 * Cache Components prerendering when `nowMs` is supplied inside `useEffect`.
 */
export function getNextScheduledOccurrence<
  T extends { readonly date: string },
>(dates: readonly T[], nowMs: number): T | null {
  for (const item of dates) {
    const targetMs = Date.parse(item.date);
    if (!Number.isNaN(targetMs) && targetMs > nowMs) {
      return item;
    }
  }
  return null;
}

/**
 * Formats an occurrence's ISO date prefix (`YYYY-MM-DD`) and bilingual Panchanga
 * label into consistent DD/MM/YYYY display strings without timezone drift.
 */
export function formatScheduledOccurrenceLabel(
  occurrence: ScheduledOccurrence
): { en: string; kn: string } {
  const datePart = occurrence.date.slice(0, 10);
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(datePart);

  if (!match) {
    return {
      en: occurrence.en,
      kn: occurrence.kn,
    };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  const weekdayIdx = utcDate.getUTCDay();

  const ddmmyyyy = `${match[3]}/${match[2]}/${match[1]}`;

  return {
    en: `${WEEKDAYS_EN[weekdayIdx]}, ${ddmmyyyy} • ${occurrence.en}`,
    kn: `${WEEKDAYS_KN[weekdayIdx]}, ${ddmmyyyy} • ${occurrence.kn}`,
  };
}
