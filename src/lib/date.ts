/** Date helpers. Everything works on plain "YYYY-MM-DD" strings in local time. */

export const DAY_MS = 24 * 60 * 60 * 1000;

export function pad(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function parseISODate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isValidISODate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const date = parseISODate(iso);
  if (Number.isNaN(date.getTime())) return false;
  return toISODate(date) === iso;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

export function daysBetween(fromISO: string, toISO: string): number {
  const from = parseISODate(fromISO).getTime();
  const to = parseISODate(toISO).getTime();
  return Math.round((to - from) / DAY_MS);
}

export function isFuture(iso: string, reference = todayISO()): boolean {
  return daysBetween(reference, iso) > 0;
}

export function ageOn(birthISO: string, onISO: string): number {
  const birth = parseISODate(birthISO);
  const on = parseISODate(onISO);
  let age = on.getFullYear() - birth.getFullYear();
  const monthDiff = on.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && on.getDate() < birth.getDate())) age -= 1;
  return age;
}

const LONG_DATE = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
});
const WEEKDAY = new Intl.DateTimeFormat("ru-RU", { weekday: "long" });
const SHORT = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short" });
const MONTH_YEAR = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" });

export function formatLongDate(iso: string): string {
  return LONG_DATE.format(parseISODate(iso));
}

export function formatWeekday(iso: string): string {
  return WEEKDAY.format(parseISODate(iso));
}

export function formatShortDate(iso: string): string {
  return SHORT.format(parseISODate(iso)).replace(".", "");
}

/** Intl lower-cases weekday and month names in Russian; a sentence starts with a capital. */
export function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatMonthYear(year: number, month: number): string {
  return MONTH_YEAR.format(new Date(year, month, 1));
}

/** Weeks start on Monday. Returns nulls for the padding cells. */
export function monthGrid(year: number, month: number): (string | null)[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(`${year}-${pad(month + 1)}-${pad(day)}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function plural(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
}

export function hoursAgoLabel(isoTimestamp: string, now: number): string {
  const diff = Math.max(0, now - new Date(isoTimestamp).getTime());
  const minutes = Math.round(diff / 60000);
  if (minutes < 60) return `${minutes} мин назад`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} ${plural(hours, ["час", "часа", "часов"])} назад`;
  const days = Math.round(hours / 24);
  return `${days} ${plural(days, ["день", "дня", "дней"])} назад`;
}
