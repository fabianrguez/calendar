import {
  addDays,
  type CalendarEvent,
  diffInDays,
  eventUtils,
  minutesIntoDay,
  setMinutesOfDay,
  startOfDay,
} from "@fabianrguez/calendar-core";

export interface Target {
  kind: "day" | "allDay" | "time";
  /** Start of the day under the pointer. */
  date: Date;
  /** Minutes from midnight under the pointer (time targets only, unsnapped). */
  minutes?: number;
  /** Timeline rows only. */
  resourceId?: string;
}

export type Interaction =
  | { type: "move"; event: CalendarEvent; grabDays: number; grabMinutes: number }
  | { type: "resize"; event: CalendarEvent; edge: "start" | "end" }
  | { type: "select" };

export interface Preview {
  start: Date;
  end: Date;
  allDay: boolean;
  mode: Interaction["type"];
  /** Timeline only: the row where a move or selection lands. */
  resourceId?: string;
}

const DAY_MIN = 24 * 60;
const snap = (minutes: number, slot: number) => Math.round(minutes / slot) * slot;

/** Where would the interaction land if released over `target`? `null` = not a valid drop. */
export function computePreview(init: Interaction, anchor: Target | null, target: Target, slot: number): Preview | null {
  if (init.type === "move") {
    const e = init.event;

    if (target.kind === "time") {
      const m = Math.min(Math.max(snap((target.minutes ?? 0) - init.grabMinutes, slot), 0), DAY_MIN - slot);
      const start = setMinutesOfDay(target.date, m);
      const next = e.allDay ? { start, end: new Date(start.getTime() + 60 * 60_000) } : eventUtils.shiftEvent(e, start);

      return { ...next, allDay: false, mode: "move", resourceId: target.resourceId };
    }

    const day = addDays(target.date, -init.grabDays);

    if (target.kind === "allDay" || e.allDay) {
      const next = e.allDay ? eventUtils.shiftEvent(e, day) : { start: day, end: addDays(day, 1) };

      return { ...next, allDay: true, mode: "move" };
    }

    return { ...eventUtils.shiftEvent(e, setMinutesOfDay(day, minutesIntoDay(e.start))), allDay: false, mode: "move" };
  }

  if (init.type === "resize") {
    const { event: e, edge } = init;
    const lastDay = startOfDay(new Date(eventUtils.effectiveEnd(e).getTime() - 1));

    if (target.kind === "time") {
      if (e.allDay) return null;
      const m = Math.min(Math.max(snap(target.minutes ?? 0, slot), 0), DAY_MIN);

      if (edge === "end") {
        const end = new Date(Math.max(setMinutesOfDay(lastDay, m).getTime(), e.start.getTime() + slot * 60_000));

        return { start: e.start, end, allDay: false, mode: "resize" };
      }

      const start = new Date(
        Math.min(
          setMinutesOfDay(startOfDay(e.start), m).getTime(),
          eventUtils.effectiveEnd(e).getTime() - slot * 60_000,
        ),
      );

      return { start, end: e.end, allDay: false, mode: "resize" };
    }

    if (edge === "end") {
      const d = new Date(Math.max(target.date.getTime(), startOfDay(e.start).getTime()));
      const endMin = minutesIntoDay(e.end);
      const end = e.allDay || endMin === 0 ? addDays(d, 1) : setMinutesOfDay(d, endMin);

      return { start: e.start, end, allDay: !!e.allDay, mode: "resize" };
    }

    const d = new Date(Math.min(target.date.getTime(), lastDay.getTime()));
    const start = e.allDay ? d : setMinutesOfDay(d, minutesIntoDay(e.start));

    return { start, end: e.end, allDay: !!e.allDay, mode: "resize" };
  }

  if (!anchor) return null;

  if (anchor.kind === "time") {
    if (target.kind !== "time" || target.resourceId !== anchor.resourceId) return null;
    const a = Math.floor((anchor.minutes ?? 0) / slot) * slot;
    const b = Math.floor((target.minutes ?? 0) / slot) * slot;
    const lo = Math.max(0, Math.min(a, b));
    const hi = Math.min(DAY_MIN, Math.max(a, b) + slot);

    return {
      start: setMinutesOfDay(anchor.date, lo),
      end: setMinutesOfDay(anchor.date, hi),
      allDay: false,
      mode: "select",
      resourceId: anchor.resourceId,
    };
  }

  if (target.kind === "time") return null;
  const [lo, hi] = anchor.date <= target.date ? [anchor.date, target.date] : [target.date, anchor.date];

  return { start: lo, end: addDays(hi, 1), allDay: true, mode: "select" };
}

export const samePreview = (a: Preview | null, b: Preview | null) =>
  a === b ||
  (!!a &&
    !!b &&
    a.start.getTime() === b.start.getTime() &&
    a.end.getTime() === b.end.getTime() &&
    a.allDay === b.allDay &&
    a.resourceId === b.resourceId);

/** Whether the preview overlaps the given day. */
export const previewCoversDay = (p: Preview, day: Date) => {
  const s = startOfDay(day);

  return p.start < addDays(s, 1) && (p.end > p.start ? p.end : addDays(p.start, 1)) > s;
};

export const grabOffsetDays = (event: CalendarEvent, target: Target | null) =>
  target && target.kind !== "time" ? Math.max(0, diffInDays(event.start, target.date)) : 0;
