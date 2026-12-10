---

title: Layout
description: Place overlapping events and multi-day bars.
---

## Timed events: `layoutDay`

`layoutDay(events, day)` returns the timed (non all-day) events of a day positioned side by side when they overlap:

```ts
interface PositionedEvent {
  event: CalendarEvent;
  startMinutes: number; // minutes from midnight, clamped to the day
  endMinutes: number;
  column: number; // overlap column (0-based)
  columns: number; // total columns of its overlap group
}
```

```ts
const items = layoutDay(events, day);
// left = column / columns, width = 1 / columns
```

## Multi-day bars: `layoutBars`

`layoutBars(events, days)` lays out all-day and multi-day events as bars over a row of days (for example a week). The days may skip dates, such as hidden weekends.

```ts
interface BarSegment {
  event: CalendarEvent;
  start: number; // first column covered (inclusive, 0-based)
  end: number; // last column covered (inclusive)
  lane: number; // row; overlapping bars never share a lane
  continuesBefore: boolean; // starts before the visible days
  continuesAfter: boolean; // ends after the visible days
}
```

`isBarEvent(event)` tells whether an event should be rendered as a bar.
