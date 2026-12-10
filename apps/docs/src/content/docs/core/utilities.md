---

title: Labels, hours and ids
description: Labels, business hours and id generation.
---

## Labels

`defaultLabels` is the English `Labels` object used by the UI; copy it and translate it to build your own interface.

```ts
import { defaultLabels, type Labels } from "@fabianrguez/calendar-core";

const es: Labels = { ...defaultLabels, today: "Hoy" };
```

## Business hours

```ts
interface BusinessHours {
  daysOfWeek?: WeekDay[]; // Monday to Friday by default
  startTime?: string; // "09:00"
  endTime?: string; // "17:00" or "24:00"
}
```

| Function                                             | Description                                        |
| ---------------------------------------------------- | -------------------------------------------------- |
| `normalizeBusinessHours(value)`                      | Turns `boolean`, one range or a list into a list.  |
| `businessIntervals(hours, day)`                      | Merged `[startMinute, endMinute]` pairs for a day. |
| `nonBusinessIntervals(hours, day, from?, to?)`       | The "closed" stretches of the day.                 |
| `isRangeInBusinessHours(hours, start, end, allDay?)` | Whether a range fits in the business hours.        |

## Ids

`createId()` generates a unique event id.
