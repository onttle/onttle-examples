/** ₩3,200 */
export function formatPrice(won: number | null): string | null {
  if (won == null || !Number.isFinite(won)) return null;
  return `₩${Math.round(won).toLocaleString("en-US")}`;
}

/** 2026-12-05 → Dec 5 */
export function formatDate(date: string | null): string | null {
  if (!date) return null;
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** tel: link from a display number (keeps digits and a leading +) */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
