import { addDays, minutesIntoDay, startOfDay } from "./dates";
import type { BusinessHours, WeekDay } from "./types";

export const DEFAULT_BUSINESS_HOURS: BusinessHours = {
  daysOfWeek: [1, 2, 3, 4, 5],
  startTime: "09:00",
  endTime: "17:00",
};

const toMinutes = (t: string | undefined, fallback: number) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? "");

  return m ? Math.min(24 * 60, +m[1] * 60 + +m[2]) : fallback;
};

/** `true` = Monday to Friday, 9:00 – 17:00. `false` / `undefined` = no business hours configured. */
export function normalizeBusinessHours(value: boolean | BusinessHours | BusinessHours[] | undefined): BusinessHours[] {
  if (!value) return [];
  if (value === true) return [DEFAULT_BUSINESS_HOURS];

  return Array.isArray(value) ? value : [value];
}

/** Business intervals of a day as merged `[startMinute, endMinute]` pairs. */
export function businessIntervals(hours: BusinessHours[], day: Date): [number, number][] {
  const weekday = day.getDay() as WeekDay;

  const list = hours
    .filter((h) => (h.daysOfWeek ?? DEFAULT_BUSINESS_HOURS.daysOfWeek!).includes(weekday))
    .map((h): [number, number] => [toMinutes(h.startTime, 9 * 60), toMinutes(h.endTime, 17 * 60)])
    .filter(([a, b]) => b > a)
    .sort((a, b) => a[0] - b[0]);

  const merged: [number, number][] = [];

  for (const [a, b] of list) {
    const last = merged.at(-1);

    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }

  return merged;
}

/** The complement of the business intervals within `[from, to]` minutes: the "closed" stretches of the day. */
export function nonBusinessIntervals(hours: BusinessHours[], day: Date, from = 0, to = 24 * 60): [number, number][] {
  const out: [number, number][] = [];
  let cursor = from;

  for (const [a, b] of businessIntervals(hours, day)) {
    if (a > cursor) out.push([cursor, Math.min(a, to)]);
    cursor = Math.max(cursor, b);
    if (cursor >= to) break;
  }

  if (cursor < to) out.push([cursor, to]);

  return out.filter(([a, b]) => b > a);
}

/**
 * Whether `[start, end)` lies inside business time. All-day ranges only need every day to have business hours;
 * timed ranges must fit inside one business interval on each day they touch.
 */
export function isRangeInBusinessHours(hours: BusinessHours[], start: Date, end: Date, allDay = false): boolean {
  if (!hours.length) return true;
  const last = new Date(Math.max(end.getTime(), start.getTime() + 1) - 1);

  for (let day = startOfDay(start); day <= last; day = addDays(day, 1)) {
    const intervals = businessIntervals(hours, day);

    if (allDay) {
      if (!intervals.length) return false;
      continue;
    }

    const from = start >= day ? minutesIntoDay(start) : 0;
    const next = addDays(day, 1);
    const to = end >= next ? 24 * 60 : minutesIntoDay(end);

    if (!intervals.some(([a, b]) => a <= from && to <= b)) return false;
  }

  return true;
}
