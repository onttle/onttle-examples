/** ₩160,000 */
export function formatFee(won: number | null): string | null {
  if (won == null || !Number.isFinite(won)) return null;
  return `₩${Math.round(won).toLocaleString("en-US")}`;
}

/** tel: link from a display number (keeps digits and a leading +) */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Monday first, the way a school week reads. Values are day_of_week (0 = Sunday). */
export const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0] as const;
export const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** "MS" from "Mina Seo" */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
