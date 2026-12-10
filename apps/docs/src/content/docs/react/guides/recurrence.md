---

title: Recurring events
description: Series, exceptions and edit scope.
---

```ts
{
  id: "gym",
  title: "Gym",
  start,
  end,
  recurrence: { freq: "weekly", byWeekday: [1, 3], until: new Date(2026, 5, 30) },
}
```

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

## How it is stored

The series is saved **only once** (in `events`, `onChange` and storage) and expanded into occurrences when rendering. Each occurrence has `seriesId` and the id `${seriesId}::${start ms}`. `onEventClick`, `renderEvent` and `renderEventForm` receive the occurrence.

## Scope

Editing or deleting an occurrence asks for a **scope**:

| Scope         | Effect                                                 |
| ------------- | ------------------------------------------------------ |
| `"this"`      | Only that occurrence (becomes an independent event).   |
| `"following"` | That one and the following ones (the series is split). |
| `"all"`       | The whole series.                                      |

The default form shows the options. With a custom `renderEventForm` it is passed with `submit(values, { scope })` and `remove(scope)`, and the rule is set with `values.recurrence` (`undefined` removes it).

When dragging or resizing an occurrence, `recurringDragScope` is applied (`"this"` by default).

## Core functions

Expanding series and editing occurrences without the component is covered in the [core recurrence docs](/core/recurrence/).

:::note
Monthly rules of the "nth weekday" kind are not supported yet.
:::
