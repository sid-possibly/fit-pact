import { formatInTimeZone } from "date-fns-tz";

export function formatInUserTimezone(
  date: string | Date,
  timezone: string,
  formatStr = "PPp"
): string {
  return formatInTimeZone(date, timezone, formatStr);
}

export function getTodayInTimezone(timezone: string): string {
  return formatInTimeZone(new Date(), timezone, "yyyy-MM-dd");
}

export function isWithinEditWindow(
  createdAt: string,
  timezone: string
): boolean {
  const created = new Date(createdAt);
  const now = new Date();
  const diffHours = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
  return diffHours <= 24;
}

export function getLocalHour(timezone: string): number {
  const hourStr = formatInTimeZone(new Date(), timezone, "H");
  return parseInt(hourStr, 10);
}
