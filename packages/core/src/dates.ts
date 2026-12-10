import type { CalendarView, DateRange, WeekDay } from "./types";

export const MINUTE = 60_000;
export const DAY_MS = 86_400_000;

export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Calendar-day arithmetic (safe across DST changes). */
export const addDays = (d: Date, n: number) =>
  new Date(
    d.getFullYear(),
    d.getMonth(),
    d.getDate() + n,
    d.getHours(),
    d.getMinutes(),
    d.getSeconds(),
    d.getMilliseconds(),
  );

/** Adds months clamping the day (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(d: Date, n: number): Date {
  const target = new Date(d.getFullYear(), d.getMonth() + n, 1, d.getHours(), d.getMinutes(), d.getSeconds());
  const last = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();

  target.setDate(Math.min(d.getDate(), last));

  return target;
}

export const startOfMonth = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export function startOfWeek(d: Date, weekStartsOn: WeekDay = 0): Date {
  const diff = (d.getDay() - weekStartsOn + 7) % 7;

  return startOfDay(addDays(d, -diff));
}

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const isSameMonth = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();

/** Whole calendar days between two dates (b - a). */
export const diffInDays = (a: Date, b: Date) =>
  Math.round((startOfDay(b).getTime() - startOfDay(a).getTime()) / DAY_MS);

export const minutesIntoDay = (d: Date) => d.getHours() * 60 + d.getMinutes();

export const setMinutesOfDay = (d: Date, minutes: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, minutes, 0, 0);

/** `n` consecutive days starting at `start`. */
export const eachDay = (start: Date, n: number): Date[] =>
  Array.from({ length: n }, (_, i) => addDays(startOfDay(start), i));

/** Weeks (arrays of 7 days) covering the month of `date`. */
export function getMonthGrid(date: Date, weekStartsOn: WeekDay = 0): Date[][] {
  const first = startOfWeek(startOfMonth(date), weekStartsOn);
  const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const weeks = Math.ceil((diffInDays(first, last) + 1) / 7);

  return Array.from({ length: weeks }, (_, w) => eachDay(addDays(first, w * 7), 7));
}

export const getWeekDays = (date: Date, weekStartsOn: WeekDay = 0) => eachDay(startOfWeek(date, weekStartsOn), 7);

/** Date range visible for a given view (end exclusive). */
export function getVisibleRange(
  view: CalendarView,
  date: Date,
  weekStartsOn: WeekDay = 0,
  agendaDays = 30,
  dayCount = 3,
): DateRange {
  switch (view) {
    case "month": {
      const grid = getMonthGrid(date, weekStartsOn);

      return { start: grid[0][0], end: addDays(grid.at(-1)![6], 1) };
    }
    case "week": {
      const start = startOfWeek(date, weekStartsOn);

      return { start, end: addDays(start, 7) };
    }
    case "day":
    case "timeline":
      return { start: startOfDay(date), end: addDays(startOfDay(date), 1) };
    case "agenda":
      return { start: startOfDay(date), end: addDays(startOfDay(date), agendaDays) };
    case "days":
      return { start: startOfDay(date), end: addDays(startOfDay(date), dayCount) };
    case "year":
      return { start: new Date(date.getFullYear(), 0, 1), end: new Date(date.getFullYear() + 1, 0, 1) };
  }
}

/** Moves `date` one step back (-1) or forward (1) for the view. */
export function navigate(view: CalendarView, date: Date, direction: -1 | 1, agendaDays = 30, dayCount = 3): Date {
  switch (view) {
    case "month":
      return addMonths(date, direction);
    case "week":
      return addDays(date, 7 * direction);
    case "day":
    case "timeline":
      return addDays(date, direction);
    case "agenda":
      return addDays(date, agendaDays * direction);
    case "days":
      return addDays(date, dayCount * direction);
    case "year":
      return addMonths(date, 12 * direction);
  }
}

/** ISO 8601 week number (weeks start on Monday, week 1 contains the first Thursday). */
export function getWeekNumber(d: Date): number {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));

  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);

  return Math.ceil(((t.getTime() - yearStart) / DAY_MS + 1) / 7);
}

/** Monday of ISO week `week` of `year`. */
export function dateOfWeek(year: number, week: number): Date {
  const jan4 = new Date(year, 0, 4);
  const monday = addDays(jan4, 1 - (jan4.getDay() || 7));

  return addDays(monday, (week - 1) * 7);
}
