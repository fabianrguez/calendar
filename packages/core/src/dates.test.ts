import { describe, expect, it } from "vitest";
import { addMonths, getMonthGrid, getVisibleRange, getWeekDays, isSameDay, navigate } from "./dates";

describe("dates", () => {
  it("clamps month overflow", () => {
    expect(addMonths(new Date(2024, 0, 31), 1).getDate()).toBe(29);
  });

  it("builds month grids honoring weekStartsOn", () => {
    const sun = getMonthGrid(new Date(2024, 1, 15), 0);
    const mon = getMonthGrid(new Date(2024, 1, 15), 1);

    expect(sun[0][0].getDay()).toBe(0);
    expect(mon[0][0].getDay()).toBe(1);
    expect(sun.every((w) => w.length === 7)).toBe(true);
    expect(sun.flat().some((d) => isSameDay(d, new Date(2024, 1, 29)))).toBe(true);
  });

  it("computes ranges and navigation", () => {
    expect(getWeekDays(new Date(2024, 1, 15), 1)[0].getDate()).toBe(12);
    const r = getVisibleRange("day", new Date(2024, 1, 15, 10));

    expect(r.end.getTime() - r.start.getTime()).toBe(86_400_000);
    expect(navigate("week", new Date(2024, 1, 15), -1).getDate()).toBe(8);
    expect(navigate("month", new Date(2024, 0, 31), 1).getMonth()).toBe(1);
  });
});
