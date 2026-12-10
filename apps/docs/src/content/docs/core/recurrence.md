---

title: Recurrence
description: Expand series into occurrences and edit them.
---

A recurring event is stored **once** with a `recurrence` rule:

```ts
interface RecurrenceRule {
  freq: "daily" | "weekly" | "monthly" | "yearly";
  interval?: number; // every N units (1 by default)
  byWeekday?: WeekDay[]; // weekly only, 0 = Sunday
  until?: Date; // last day (inclusive) on which an occurrence can start
  count?: number; // total number of occurrences
  exceptions?: Date[]; // excluded original start dates
}
```

## Expanding

`expandEvents(events, range)` replaces each series with the occurrences overlapping `range`. Occurrences carry `seriesId` and the id `${seriesId}::${start ms}`; the rest of the events pass through untouched.

```ts
import { eventUtils } from "@fabianrguez/calendar-core";

const visible = eventUtils.expandEvents(events, { start, end });
```

## Editing an occurrence

```ts
// scope: "this" | "following" | "all"
events = eventUtils.updateOccurrence(events, occurrence, { title: "Moved" }, "following");
events = eventUtils.removeOccurrence(events, occurrence, "this");
```

| Scope         | Effect                                                 |
| ------------- | ------------------------------------------------------ |
| `"this"`      | Only that occurrence (becomes an independent event).   |
| `"following"` | That one and the following ones (the series is split). |
| `"all"`       | The whole series.                                      |

:::note
Monthly rules of the "nth weekday" kind are not supported yet. Monthly and yearly rules skip dates that do not exist (for example the 31st).
:::
