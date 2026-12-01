/**
 * Format an ISO date string (YYYY-MM-DD), Date object, or already-formatted
 * DD/MM/YYYY string consistently as DD/MM/YYYY across the portal.
 */
export function formatDateDDMMYYYY(
  value?: string | Date | null
): string {
  if (!value) return "";

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "";
    const dd = String(value.getDate()).padStart(2, "0");
    const mm = String(value.getMonth() + 1).padStart(2, "0");
    const yyyy = value.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed === "N/A") return trimmed;

  // Already DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
    return trimmed;
  }

  // ISO YYYY-MM-DD (from <input type="date"> or ISO timestamps)
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    const [, yyyy, mm, dd] = isoMatch;
    return `${dd}/${mm}/${yyyy}`;
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, "0");
    const mm = String(parsed.getMonth() + 1).padStart(2, "0");
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  return trimmed;
}

/**
 * Format a Date object as "DD/MM/YYYY, hh:mm AM/PM" consistently regardless of
 * browser or server OS locale.
 */
export function formatDateTimeDDMMYYYY(date: Date = new Date()): string {
  const datePart = formatDateDDMMYYYY(date);
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 || 12;
  const hh = String(hours12).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  return `${datePart}, ${hh}:${min} ${period}`;
}
