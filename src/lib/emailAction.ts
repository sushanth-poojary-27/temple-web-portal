export const TEMPLE_EMAIL_MAILTO =
  "mailto:shridurgaparameshwariullur@gmail.com?subject=Temple%20Enquiry";

export const TEMPLE_GMAIL_COMPOSE_URL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=shridurgaparameshwariullur@gmail.com&su=Temple%20Enquiry";

export function isMobileOrTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
  );
}

export async function copyTextSafe(text: string): Promise<boolean> {
  if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
    return false;
  }
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
