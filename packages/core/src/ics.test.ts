import { describe, expect, it } from "vitest";
import { parseICS, toICS } from "./ics";
import type { CalendarEvent } from "./types";

describe("ics", () => {
  it("round-trips timed, all-day and recurring events", () => {
    const events: CalendarEvent[] = [
      {
        id: "a",
        title: "Reunión, equipo; semanal",
        description: "Línea 1\nLínea 2",
        start: new Date(2024, 1, 12, 10),
        end: new Date(2024, 1, 12, 11),
        recurrence: {
          freq: "weekly",
          interval: 2,
          byWeekday: [1, 3],
          count: 5,
          exceptions: [new Date(Date.UTC(2024, 1, 14, 9))],
        },
      },
      { id: "b", title: "Festivo", start: new Date(2024, 1, 20), end: new Date(2024, 1, 21), allDay: true },
    ];
    const parsed = parseICS(toICS(events));

    expect(parsed).toHaveLength(2);
    expect(parsed[0]).toMatchObject({ id: "a", title: events[0].title, description: events[0].description });
    expect(parsed[0].start.getTime()).toBe(events[0].start.getTime());
    expect(parsed[0].recurrence).toMatchObject({ freq: "weekly", interval: 2, byWeekday: [1, 3], count: 5 });
    expect(parsed[0].recurrence?.exceptions?.[0].getTime()).toBe(Date.UTC(2024, 1, 14, 9));
    expect(parsed[1].allDay).toBe(true);
    expect(parsed[1].start).toEqual(new Date(2024, 1, 20));
    expect(parsed[1].end).toEqual(new Date(2024, 1, 21));
  });

  it("defaults missing DTEND and folds long lines", () => {
    const long = "x".repeat(200);
    const ics = toICS([{ id: "c", title: long, start: new Date(2024, 0, 1, 9), end: new Date(2024, 0, 1, 10) }]);

    expect(ics.split("\r\n").every((l) => l.length <= 75)).toBe(true);
    expect(parseICS(ics)[0].title).toBe(long);

    const [e] = parseICS("BEGIN:VEVENT\nDTSTART:20240101T090000\nSUMMARY:Hi\nEND:VEVENT");

    expect(e.end.getTime() - e.start.getTime()).toBe(3600000);
  });
});
