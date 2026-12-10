---

title: Dates
description: Date helpers, month grids, visible ranges and navigation.
---

All helpers work with local time and never mutate their arguments.

## Basics

| Function                                           | Description                                       |
| -------------------------------------------------- | ------------------------------------------------- |
| `startOfDay(d)`, `startOfMonth(d)`                 | First instant of the day / month.                 |
| `startOfWeek(d, weekStartsOn)`                     | First day of the week (`0` = Sunday by default).  |
| `addDays(d, n)`, `addMonths(d, n)`                 | Shift a date, clamping the day on shorter months. |
| `isSameDay(a, b)`, `isSameMonth(a, b)`             | Comparisons.                                      |
| `diffInDays(a, b)`                                 | Calendar days between two dates.                  |
| `minutesIntoDay(d)`, `setMinutesOfDay(d, minutes)` | Read or set the time of day in minutes.           |
| `eachDay(start, n)`                                | `n` consecutive days.                             |
| `getWeekNumber(d)`, `dateOfWeek(year, week)`       | ISO week number and its inverse.                  |

## Grids

```ts
import { getMonthGrid, getWeekDays } from "@fabianrguez/calendar-core";

const weeks = getMonthGrid(new Date(2026, 11, 9), 1); // Date[][], weeks starting on Monday
const days = getWeekDays(new Date(2026, 11, 9), 1); // Date[7]
```

## Visible range and navigation

`getVisibleRange(view, date, weekStartsOn?, agendaDays?, dayCount?)` returns the `{ start, end }` range (end exclusive) a view shows. `navigate(view, date, direction, agendaDays?, dayCount?)` moves one step back (`-1`) or forward (`1`).

```ts
import { getVisibleRange, navigate } from "@fabianrguez/calendar-core";

const range = getVisibleRange("week", new Date(), 1);
const next = navigate("week", new Date(), 1);
```

Views are `"month" | "week" | "day" | "agenda" | "year" | "days" | "timeline"`.
