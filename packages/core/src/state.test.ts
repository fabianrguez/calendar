import { describe, expect, it } from "vitest";
import { isRangeInBusinessHours, nonBusinessIntervals, normalizeBusinessHours } from "./business-hours";
import { getWeekNumber } from "./dates";
import { expandEvents, removeOccurrence, updateOccurrence } from "./recurrence";
import * as S from "./state";
import { createWebStorage } from "./storage";
import { createCalendarStore } from "./store";
import type { CalendarEvent } from "./types";

const ev = (id: string, sh: number, eh: number, extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
  id,
  title: id,
  start: new Date(2024, 1, 15, sh),
  end: new Date(2024, 1, 15, eh),
  ...extra,
});

describe("state", () => {
  it("adds with default 1h duration, updates and removes", () => {
    let events = S.addEvent([], { id: "a", title: "A", start: new Date(2024, 1, 15, 9) });

    expect(events[0].end.getHours()).toBe(10);
    events = S.updateEvent(events, "a", { title: "B" });
    expect(events[0].title).toBe("B");
    expect(S.removeEvent(events, "a")).toEqual([]);
  });

  it("moves keeping duration and resizes with a minimum", () => {
    const events = [ev("a", 9, 11)];
    const moved = S.moveEvent(events, "a", new Date(2024, 1, 16, 14));

    expect(moved[0].end).toEqual(new Date(2024, 1, 16, 16));

    expect(S.resizeEvent(events, "a", new Date(2024, 1, 15, 8))[0].end.getTime()).toBe(
      events[0].start.getTime() + 60_000,
    );
  });

  it("keeps all-day events on whole days when moving", () => {
    const e = ev("a", 0, 0, { allDay: true, end: new Date(2024, 1, 17) });
    const moved = S.moveEvent([e], "a", new Date(2024, 2, 1, 15))[0];

    expect(moved.start).toEqual(new Date(2024, 2, 1));
    expect(moved.end).toEqual(new Date(2024, 2, 3));
  });

  it("filters by day, including multi-day timed events", () => {
    const night = { ...ev("n", 22, 23), end: new Date(2024, 1, 16, 2) };

    expect(S.eventsOnDay([night], new Date(2024, 1, 16))).toHaveLength(1);
    expect(S.eventsOnDay([night], new Date(2024, 1, 17))).toHaveLength(0);
  });

  it("lays out overlapping events side by side", () => {
    const l = S.layoutDay([ev("a", 9, 11), ev("b", 10, 12), ev("c", 13, 14)], new Date(2024, 1, 15));
    const by = Object.fromEntries(l.map((p) => [p.event.id, p]));

    expect([by.a.column, by.b.column]).toEqual([0, 1]);
    expect([by.a.columns, by.b.columns, by.c.columns]).toEqual([2, 2, 1]);
  });
});

describe("bars", () => {
  it("assigns lanes to overlapping bars and clips to the visible days", () => {
    const days = [0, 1, 2, 3, 4, 5, 6].map((i) => new Date(2024, 1, 11 + i));
    const a = ev("a", 0, 0, { allDay: true, start: new Date(2024, 1, 9), end: new Date(2024, 1, 13) });
    const b = ev("b", 0, 0, { allDay: true, start: new Date(2024, 1, 12), end: new Date(2024, 1, 13) });
    const c = ev("c", 0, 0, { allDay: true, start: new Date(2024, 1, 13), end: new Date(2024, 1, 14) });
    const by = Object.fromEntries(S.layoutBars([a, b, c], days).map((s) => [s.event.id, s]));

    expect(by.a).toMatchObject({ start: 0, end: 1, lane: 0, continuesBefore: true, continuesAfter: false });
    expect(by.b.lane).toBe(1);
    expect(by.c.lane).toBe(0);
  });

  it("treats all-day and multi-day timed events as bars", () => {
    expect(S.isBarEvent(ev("a", 9, 10))).toBe(false);
    expect(S.isBarEvent({ ...ev("a", 22, 23), end: new Date(2024, 1, 16, 2) })).toBe(true);
    expect(S.isBarEvent(ev("a", 0, 0, { allDay: true }))).toBe(true);
  });
});

describe("store + storage", () => {
  it("persists and revives dates", () => {
    localStorage.clear();
    const storage = createWebStorage("k");
    const store = createCalendarStore({ storage });

    store.addEvent({ id: "a", title: "A", start: new Date(2024, 1, 15, 9) });
    const again = createCalendarStore({ storage });

    expect(again.getState()[0].start).toEqual(new Date(2024, 1, 15, 9));
  });
});

describe("recurrence", () => {
  const range = { start: new Date(2024, 0, 1), end: new Date(2024, 2, 1) };

  const series = (recurrence: CalendarEvent["recurrence"], extra: Partial<CalendarEvent> = {}): CalendarEvent => ({
    id: "s",
    title: "S",
    start: new Date(2024, 0, 3, 9),
    end: new Date(2024, 0, 3, 10),
    recurrence,
    ...extra,
  });

  const days = (evs: CalendarEvent[]) => evs.map((e) => e.start.getMonth() * 100 + e.start.getDate());

  it("expands daily, weekly and monthly rules", () => {
    expect(expandEvents([series({ freq: "daily", interval: 10 })], range)).toHaveLength(6);
    const weekly = expandEvents([series({ freq: "weekly", byWeekday: [1, 3], count: 5 })], range);

    expect(days(weekly)).toEqual([3, 8, 10, 15, 17].map((d) => d));

    const monthly = expandEvents(
      [series({ freq: "monthly" }, { start: new Date(2024, 0, 31, 9), end: new Date(2024, 0, 31, 10) })],
      range,
    );

    expect(days(monthly)).toEqual([31]); // February has no 31st
  });

  it("honors until, exceptions, all-day length and range overlap", () => {
    const e = series({ freq: "daily", until: new Date(2024, 0, 6), exceptions: [new Date(2024, 0, 4, 9)] });

    expect(days(expandEvents([e], range))).toEqual([3, 5, 6]);
    const bar = series({ freq: "weekly" }, { allDay: true, start: new Date(2024, 0, 5), end: new Date(2024, 0, 8) });
    const out = expandEvents([bar], { start: new Date(2024, 0, 14), end: new Date(2024, 0, 15) });

    expect(out.map((o) => o.start.getDate())).toEqual([12]);
    expect(out[0].end.getDate()).toBe(15);
    expect(out[0].seriesId).toBe("s");
  });

  it("edits one occurrence, the following ones or all", () => {
    const base = [series({ freq: "daily", count: 5 })];
    const occ = expandEvents(base, range)[2];
    const patch = { title: "X", start: new Date(2024, 0, 5, 11), end: new Date(2024, 0, 5, 12) };

    const one = updateOccurrence(base, occ, patch, "this");

    expect(days(expandEvents(one, range).sort((a, b) => +a.start - +b.start))).toEqual([3, 4, 5, 6, 7]);
    expect(one.find((e) => e.title === "X")?.recurrence).toBeUndefined();
    expect(expandEvents(one, range).filter((e) => e.title === "S")).toHaveLength(4);

    const following = updateOccurrence(base, occ, { title: "X" }, "following");
    const after = expandEvents(following, range);

    expect(after.filter((e) => e.title === "S")).toHaveLength(2);
    expect(after.filter((e) => e.title === "X")).toHaveLength(3);

    const all = updateOccurrence(base, occ, patch, "all");
    const first = expandEvents(all, range)[0];

    expect(first.title).toBe("X");
    expect([first.start.getDate(), first.start.getHours(), first.end.getHours()]).toEqual([3, 11, 12]);
  });

  it("removes one occurrence, the following ones or all", () => {
    const base = [series({ freq: "daily", count: 5 })];
    const occ = expandEvents(base, range)[2];

    expect(expandEvents(removeOccurrence(base, occ, "this"), range)).toHaveLength(4);
    expect(expandEvents(removeOccurrence(base, occ, "following"), range)).toHaveLength(2);
    expect(removeOccurrence(base, occ, "all")).toEqual([]);
  });
});

describe("business hours and hidden days", () => {
  it("computes closed stretches and range checks", () => {
    const hours = normalizeBusinessHours({ startTime: "09:00", endTime: "17:00" });
    const mon = new Date(2024, 1, 12);

    expect(nonBusinessIntervals(hours, mon)).toEqual([
      [0, 540],
      [1020, 1440],
    ]);

    expect(nonBusinessIntervals(hours, new Date(2024, 1, 11))).toEqual([[0, 1440]]);
    expect(isRangeInBusinessHours(hours, new Date(2024, 1, 12, 10), new Date(2024, 1, 12, 11))).toBe(true);
    expect(isRangeInBusinessHours(hours, new Date(2024, 1, 12, 16), new Date(2024, 1, 12, 18))).toBe(false);
    expect(isRangeInBusinessHours(hours, new Date(2024, 1, 10), new Date(2024, 1, 11), true)).toBe(false);
  });

  it("lays bars out over non-consecutive days and numbers weeks", () => {
    const days = [12, 13, 14, 15, 16].map((d) => new Date(2024, 1, d));

    const bar: CalendarEvent = {
      id: "b",
      title: "B",
      start: new Date(2024, 1, 15),
      end: new Date(2024, 1, 20),
      allDay: true,
    };

    const [seg] = S.layoutBars([bar], days);

    expect([seg.start, seg.end, seg.continuesAfter]).toEqual([3, 4, true]);
    expect(getWeekNumber(new Date(2024, 0, 1))).toBe(1);
    expect(getWeekNumber(new Date(2024, 11, 30))).toBe(1);
  });
});

describe("store.getEventsInRange", () => {
  it("returns overlapping events and expands recurring series", () => {
    const store = createCalendarStore({
      defaultEvents: [
        ev("in", 9, 10),
        { ...ev("out", 9, 10), start: new Date(2024, 2, 1, 9), end: new Date(2024, 2, 1, 10) },
        ev("daily", 8, 9, { recurrence: { freq: "daily" } }),
      ],
    });

    const range = { start: new Date(2024, 1, 15), end: new Date(2024, 1, 17) };
    const result = store.getEventsInRange(range);

    expect(result.map((e) => e.id).filter((id) => !id.includes("::"))).toEqual(["in"]);
    expect(result.filter((e) => e.seriesId === "daily")).toHaveLength(2);
  });
});

describe("NewEvent inputs and validation", () => {
  it("accepts ISO strings and timestamps", () => {
    const [e] = S.addEvent([], { title: "A", start: "2024-02-15T09:00:00", end: new Date(2024, 1, 15, 11).getTime() });

    expect(e.start).toEqual(new Date("2024-02-15T09:00:00"));
    expect(e.end).toEqual(new Date(2024, 1, 15, 11));
  });

  it("explains invalid input", () => {
    expect(() => S.addEvent([], { title: "A", start: "nope" })).toThrow(/`start` is not a valid date/);
    expect(() => S.addEvent([], { title: "A", start: 10, end: 5 })).toThrow(/ends before it starts/);
    expect(() =>
      S.addEvent([{ id: "x", title: "", start: new Date(), end: new Date() }], { id: "x", title: "A", start: 1 }),
    ).toThrow(/already exists/);
  });
});

describe("store undo / redo", () => {
  it("undoes and redoes changes", () => {
    const store = createCalendarStore({ undoRedo: true });

    store.addEvent({ title: "A", start: 0 });
    store.addEvent({ title: "B", start: 0 });
    expect(store.getState()).toHaveLength(2);
    store.undo();
    expect(store.getState()).toHaveLength(1);
    expect(store.canRedo()).toBe(true);
    store.redo();
    expect(store.getState()).toHaveLength(2);
    store.undo();
    store.addEvent({ title: "C", start: 0 });
    expect(store.canRedo()).toBe(false);
  });
});

describe("createWebStorage versions", () => {
  it("migrates data saved with an older version", () => {
    const data: Record<string, string> = {
      k: JSON.stringify([{ id: "1", title: "Old", start: "2024-01-01", end: "2024-01-02" }]),
    };
    const storage = {
      getItem: (k: string) => data[k] ?? null,
      setItem: (k: string, v: string) => {
        data[k] = v;
      },
    };
    const adapter = createWebStorage("k", {
      storage,
      version: 2,
      migrate: (list, from) =>
        from < 2 ? list.map((e) => ({ ...(e as object), title: `v2 ${(e as { title: string }).title}` })) : list,
    });
    const loaded = adapter.load() as CalendarEvent[];

    expect(loaded[0].title).toBe("v2 Old");
    adapter.save(loaded);
    expect(JSON.parse(data.k).version).toBe(2);
    expect(adapter.load()).toHaveLength(1);
  });
});
