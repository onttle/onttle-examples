/**
 * "Today" for the academy is the date in Seoul, not the server's clock (Vercel runs in UTC: from midnight to 9 am KST
 * a UTC date would be one day behind).
 */
const TIME_ZONE = "Asia/Seoul";

export interface AcademyToday {
  /** YYYY-MM-DD in Asia/Seoul */
  date: string;
  /** 0 = Sunday … 6 = Saturday, in Asia/Seoul */
  dayOfWeek: number;
}

export function todayInSeoul(now: Date = new Date()): AcademyToday {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return { date: `${get("year")}-${get("month")}-${get("day")}`, dayOfWeek: weekdays.indexOf(get("weekday")) };
}

/** Adds days to a YYYY-MM-DD date (calendar arithmetic, no time zone involved). */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
