import { addDays, diffInDays, minutesIntoDay, startOfDay } from "./dates";
import { createId } from "./id";
import { effectiveEnd } from "./state";
import type { CalendarEvent, DateRange, RecurrenceRule, RecurrenceScope } from "./types";

const SEP = "::";
const MAX_ITERATIONS = 100_000;

/** Original start of an occurrence (its id is `${seriesId}::${start ms}`). */
const occurrenceStartOf = (occ: CalendarEvent) => new Date(Number(occ.id.split(SEP).pop()));

/** Starts of every occurrence of a series, in order, honoring `until` and `count` (but not `exceptions`). */
function* occurrenceStarts(e: CalendarEvent): Generator<Date> {
  const r = e.recurrence!;
  const n = Math.max(1, Math.floor(r.interval ?? 1));
  const s = e.start;

  const at = (day: number, month = s.getMonth(), year = s.getFullYear()) =>
    new Date(year, month, day, s.getHours(), s.getMinutes(), s.getSeconds(), s.getMilliseconds());

  const lastDay = r.until ? addDays(startOfDay(r.until), 1).getTime() : Infinity;
  const weekdays = [...new Set(r.byWeekday?.length ? r.byWeekday : [s.getDay() as number])].sort((a, b) => a - b);

  function* candidates(): Generator<Date> {
    for (let k = 0; k < MAX_ITERATIONS; k++) {
      if (r.freq === "daily") yield at(s.getDate() + k * n);
      else if (r.freq === "weekly") {
        for (const wd of weekdays) {
          const d = at(s.getDate() - s.getDay() + k * n * 7 + wd);

          if (d >= s) yield d;
        }
      } else if (r.freq === "monthly") {
        const d = at(s.getDate(), s.getMonth() + k * n);

        if (d.getDate() === s.getDate()) yield d; // skips months without that day (e.g. 31st)
      } else {
        const d = at(s.getDate(), s.getMonth(), s.getFullYear() + k * n);

        if (d.getMonth() === s.getMonth()) yield d;
      }
    }
  }

  let emitted = 0;

  for (const d of candidates()) {
    if (d.getTime() >= lastDay || (r.count !== undefined && emitted >= r.count)) return;
    emitted++;
    yield d;
  }
}

function occurrenceEnd(e: CalendarEvent, start: Date): Date {
  const end = effectiveEnd(e);

  return e.allDay
    ? addDays(startOfDay(start), Math.max(1, diffInDays(e.start, end)))
    : new Date(start.getTime() + (end.getTime() - e.start.getTime()));
}

/**
 * Replaces recurring events by their occurrences overlapping `range`.
 * Occurrences carry `seriesId` and the id `${seriesId}::${start ms}`. Other events pass through untouched.
 */
export function expandEvents(events: CalendarEvent[], range: DateRange): CalendarEvent[] {
  const out: CalendarEvent[] = [];

  for (const e of events) {
    if (!e.recurrence) {
      out.push(e);
      continue;
    }

    const skipped = new Set(e.recurrence.exceptions?.map((d) => d.getTime()));

    for (const start of occurrenceStarts(e)) {
      if (start >= range.end) break;
      const end = occurrenceEnd(e, start);

      if (end <= range.start || skipped.has(start.getTime())) continue;
      out.push({ ...e, id: `${e.id}${SEP}${start.getTime()}`, seriesId: e.id, start, end });
    }
  }

  return out;
}

const withRule = (e: CalendarEvent, recurrence: RecurrenceRule | undefined): CalendarEvent => ({ ...e, recurrence });

/** Series cut so that it ends the day before `from`. */
function endBefore(master: CalendarEvent, from: Date): CalendarEvent {
  const { count: _count, ...rule } = master.recurrence!;

  void _count;

  return withRule(master, { ...rule, until: addDays(startOfDay(from), -1) });
}

const findSeries = (events: CalendarEvent[], occ: CalendarEvent) =>
  events.find((e) => e.id === occ.seriesId && e.recurrence);

/**
 * Applies `patch` to an occurrence: only to it (`this`, it becomes a standalone event),
 * to it and the next ones (`following`, the series is split) or to the whole series (`all`).
 */
export function updateOccurrence(
  events: CalendarEvent[],
  occ: CalendarEvent,
  patch: Partial<Omit<CalendarEvent, "id">>,
  scope: RecurrenceScope = "all",
): CalendarEvent[] {
  const master = findSeries(events, occ);

  if (!master) return events;
  const origin = occurrenceStartOf(occ);
  const { start: pStart, end: pEnd, recurrence, seriesId: _s, ...rest } = patch;

  void _s;
  const hasRule = "recurrence" in patch;
  const start = pStart ?? occ.start;
  const allDay = rest.allDay ?? occ.allDay;
  const end = pEnd ?? (pStart ? occurrenceEnd({ ...occ, allDay }, pStart) : occ.end);

  if (scope === "this") {
    const { recurrence: _r, seriesId: _i, ...base } = occ;

    void _r;
    void _i;
    const exceptions = [...(master.recurrence!.exceptions ?? []), origin];

    return [
      ...events.map((e) => (e === master ? withRule(master, { ...master.recurrence!, exceptions }) : e)),
      { ...base, ...rest, id: createId(), start, end },
    ];
  }

  if (scope === "following" && origin > master.start) {
    const before = [...occurrenceStarts(master)].filter((d) => d < origin).length;
    const old = master.recurrence!;

    const rule: RecurrenceRule = hasRule
      ? { ...recurrence!, exceptions: undefined }
      : {
          ...old,
          count: old.count === undefined ? undefined : Math.max(1, old.count - before),
          exceptions: old.exceptions?.filter((d) => d >= origin),
        };

    const tail: CalendarEvent = {
      ...master,
      ...rest,
      id: createId(),
      start,
      end,
      recurrence: hasRule && !recurrence ? undefined : rule,
    };

    return [...events.map((e) => (e === master ? endBefore(master, origin) : e)), tail];
  }

  // Whole series: shift it by how far this occurrence moved (calendar days + time of day).
  const dayShift = diffInDays(origin, start);
  const minuteShift = minutesIntoDay(start) - minutesIntoDay(origin);

  const shift = (d: Date) =>
    new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayShift, d.getHours(), d.getMinutes() + minuteShift);

  const newStart = shift(master.start);

  const newEnd = allDay
    ? addDays(startOfDay(newStart), Math.max(1, diffInDays(start, end)))
    : new Date(newStart.getTime() + (end.getTime() - start.getTime()));

  const source = hasRule ? recurrence : master.recurrence;

  const rule = source && {
    ...source,
    exceptions: (hasRule ? (recurrence?.exceptions ?? master.recurrence?.exceptions) : source.exceptions)?.map(shift),
  };

  return events.map((e) => (e === master ? { ...master, ...rest, start: newStart, end: newEnd, recurrence: rule } : e));
}

/** Removes an occurrence, it and the next ones, or the whole series. */
export function removeOccurrence(
  events: CalendarEvent[],
  occ: CalendarEvent,
  scope: RecurrenceScope = "all",
): CalendarEvent[] {
  const master = findSeries(events, occ);

  if (!master) return events;
  const origin = occurrenceStartOf(occ);

  if (scope === "all" || (scope === "following" && origin <= master.start)) return events.filter((e) => e !== master);
  if (scope === "following") return events.map((e) => (e === master ? endBefore(master, origin) : e));

  return events.map((e) =>
    e === master
      ? withRule(master, { ...master.recurrence!, exceptions: [...(master.recurrence!.exceptions ?? []), origin] })
      : e,
  );
}
