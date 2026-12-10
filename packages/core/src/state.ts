import { addDays, diffInDays, minutesIntoDay, startOfDay } from "./dates";
import { createId } from "./id";
import type { CalendarEvent, DateInput, DateRange, NewEvent } from "./types";

export const sortEvents = (events: CalendarEvent[]) =>
  events
    .slice()
    .sort(
      (a, b) =>
        Number(!!b.allDay) - Number(!!a.allDay) ||
        a.start.getTime() - b.start.getTime() ||
        b.end.getTime() - a.end.getTime(),
    );

/** Last instant the event occupies (all-day events cover whole days). */
export function effectiveEnd(e: CalendarEvent): Date {
  if (e.allDay) return e.end > e.start ? e.end : addDays(startOfDay(e.start), 1);

  return e.end > e.start ? e.end : new Date(e.start.getTime() + 1);
}

/** Whether the event overlaps the range [start, end). */
export const eventInRange = (e: CalendarEvent, range: DateRange) => {
  const start = e.allDay ? startOfDay(e.start) : e.start;

  return start < range.end && effectiveEnd(e) > range.start;
};

export const eventsInRange = (events: CalendarEvent[], range: DateRange) =>
  sortEvents(events.filter((e) => eventInRange(e, range)));

export const eventsOnDay = (events: CalendarEvent[], day: Date) =>
  eventsInRange(events, { start: startOfDay(day), end: addDays(startOfDay(day), 1) });

/** Converts a `Date`, ISO string or timestamp to a `Date`. Throws a clear error when it is not a valid date. */
export function toDate(value: DateInput, field = "date"): Date {
  const date = value instanceof Date ? value : new Date(value);

  if (typeof value !== "string" && typeof value !== "number" && !(value instanceof Date)) {
    throw new TypeError(`[calendar] \`${field}\` must be a Date, an ISO string or a timestamp (got ${typeof value}).`);
  }

  if (Number.isNaN(date.getTime()))
    throw new RangeError(`[calendar] \`${field}\` is not a valid date: ${String(value)}.`);

  return date;
}

export function addEvent(events: CalendarEvent[], input: NewEvent): CalendarEvent[] {
  if (typeof input?.title !== "string") throw new TypeError("[calendar] an event needs a `title` string.");
  const start = toDate(input.start, "start");
  const end = input.end === undefined ? new Date(start.getTime() + 60 * 60_000) : toDate(input.end, "end");
  const id = input.id ?? createId();

  if (end < start) throw new RangeError(`[calendar] event ${JSON.stringify(id)} ends before it starts.`);

  if (events.some((e) => e.id === id)) {
    throw new Error(`[calendar] an event with id ${JSON.stringify(id)} already exists; ids must be unique.`);
  }

  return [...events, { ...input, id, start, end }];
}

export const updateEvent = (
  events: CalendarEvent[],
  id: string,
  patch: Partial<Omit<CalendarEvent, "id">>,
): CalendarEvent[] =>
  events.some((e) => e.id === id) ? events.map((e) => (e.id === id ? { ...e, ...patch } : e)) : events;

export const removeEvent = (events: CalendarEvent[], id: string): CalendarEvent[] =>
  events.some((e) => e.id === id) ? events.filter((e) => e.id !== id) : events;

/** Moves the event to a new start, keeping its duration. */
export function moveEvent(events: CalendarEvent[], id: string, newStart: Date): CalendarEvent[] {
  const e = events.find((x) => x.id === id);

  if (!e || newStart.getTime() === e.start.getTime()) return events;

  return updateEvent(events, id, shiftEvent(e, newStart));
}

export function shiftEvent(e: CalendarEvent, newStart: Date): Pick<CalendarEvent, "start" | "end"> {
  if (e.allDay) {
    const start = startOfDay(newStart);

    return { start, end: addDays(start, Math.max(1, diffInDays(e.start, effectiveEnd(e)))) };
  }

  return { start: newStart, end: new Date(newStart.getTime() + (effectiveEnd(e).getTime() - e.start.getTime())) };
}

/** Changes the end of a timed event (never before start + 1 minute). */
export function resizeEvent(events: CalendarEvent[], id: string, newEnd: Date): CalendarEvent[] {
  const e = events.find((x) => x.id === id);

  if (!e) return events;
  const end = newEnd.getTime() <= e.start.getTime() ? new Date(e.start.getTime() + 60_000) : newEnd;

  return end.getTime() === e.end.getTime() ? events : updateEvent(events, id, { end });
}

/** All-day and multi-day events are drawn as bars spanning columns instead of timed blocks. */
export const isBarEvent = (e: CalendarEvent) =>
  !!e.allDay || diffInDays(e.start, new Date(effectiveEnd(e).getTime() - 1)) > 0;

export interface BarSegment {
  event: CalendarEvent;
  /** First / last column (inclusive, 0-based) the bar covers within `days`. */
  start: number;
  end: number;
  /** Row of the bar; bars that overlap in time never share a lane. */
  lane: number;
  /** The event started before / ends after the visible days. */
  continuesBefore: boolean;
  continuesAfter: boolean;
}

/**
 * Lays out events as bars over `days` (e.g. a week row). Days may skip dates (hidden weekends):
 * a bar spans the visible columns its event touches.
 */
export function layoutBars(events: CalendarEvent[], days: Date[]): BarSegment[] {
  if (!days.length) return [];
  const starts = days.map((d) => startOfDay(d));
  const firstDay = starts[0];
  const afterLast = addDays(starts[starts.length - 1], 1);

  const items = events
    .map((event) => {
      const end = effectiveEnd(event);
      const touched = starts.map((s, i) => (event.start < addDays(s, 1) && end > s ? i : -1)).filter((i) => i >= 0);

      return { event, touched, end };
    })
    .filter((i) => i.touched.length)
    .map((i) => ({ ...i, from: i.touched[0], to: i.touched[i.touched.length - 1] }))
    .sort(
      (a, b) => a.from - b.from || b.to - b.from - (a.to - a.from) || a.event.start.getTime() - b.event.start.getTime(),
    );

  const laneEnds: number[] = [];

  return items.map(({ event, from, to, end }) => {
    let lane = laneEnds.findIndex((e) => e < from);

    if (lane === -1) lane = laneEnds.length;
    laneEnds[lane] = to;

    return {
      event,
      start: from,
      end: to,
      lane,
      continuesBefore: event.start < firstDay,
      continuesAfter: end > afterLast,
    };
  });
}

export interface PositionedEvent {
  event: CalendarEvent;
  /** Minutes from midnight, clamped to the day. */
  startMinutes: number;
  endMinutes: number;
  /** Overlap column (0-based) and total columns of its overlap group. */
  column: number;
  columns: number;
}

/** Lays out the timed (non all-day) events of one day, side by side when they overlap. */
export function layoutDay(events: CalendarEvent[], day: Date): PositionedEvent[] {
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);

  const items = sortEvents(events)
    .filter((e) => !e.allDay)
    .filter((e) => e.start < dayEnd && effectiveEnd(e) > dayStart)
    .map((event) => {
      const startMinutes = event.start < dayStart ? 0 : minutesIntoDay(event.start);
      const end = effectiveEnd(event);
      const endMinutes = end >= dayEnd ? 24 * 60 : minutesIntoDay(end);

      return { event, startMinutes, endMinutes: Math.max(endMinutes, startMinutes + 1), column: 0, columns: 1 };
    });

  let group: typeof items = [];
  let groupEnd = -1;

  const flush = () => {
    const cols = Math.max(0, ...group.map((g) => g.column + 1));

    for (const g of group) g.columns = cols;
    group = [];
    groupEnd = -1;
  };

  const colEnds: number[] = [];

  for (const item of items) {
    if (group.length && item.startMinutes >= groupEnd) {
      flush();
      colEnds.length = 0;
    }

    let col = colEnds.findIndex((end) => end <= item.startMinutes);

    if (col === -1) col = colEnds.length;
    colEnds[col] = item.endMinutes;
    item.column = col;
    group.push(item);
    groupEnd = Math.max(groupEnd, item.endMinutes);
  }

  flush();

  return items;
}
