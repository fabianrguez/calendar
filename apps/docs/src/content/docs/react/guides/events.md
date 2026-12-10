---

title: Events
description: The event data model.
---

```ts
interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date; // exclusive
  allDay?: boolean;
  description?: string;
  color?: string; // any CSS color
  data?: Record<string, unknown>; // data for custom renders
  recurrence?: RecurrenceRule; // turns the event into a series
  calendarId?: string; // layer (see "Calendars and resources")
  resourceId?: string; // timeline row
}
```

:::caution
`end` is **exclusive**. A 9:00 to 10:00 event ends at `10:00`; an all-day event lasting one day ends the next day at 00:00.
:::

## All-day and multi-day events

`allDay` events and those that span several days are drawn as **continuous bars** (in the "all-day" row of week/day and in the month view).

## Color

It is resolved in this order: `event.color` → calendar color (`calendarId`) → resource color (`resourceId`) → default blue. Each event exposes the CSS variable `--event-color`, so `classNames.event` can restyle it, for example `!bg-[var(--event-color)]`.

## Custom data

`data` travels with the event and is available in `renderEvent` and `renderEventPopover`:

```tsx
<Calendar
  renderEvent={({ event }) => (
    <span>
      {event.title} · {String(event.data?.team)}
    </span>
  )}
/>;
```

## Pure functions

In controlled mode you can use `eventUtils` (re-exported from `calendar-core`): `addEvent`, `moveEvent`, `resizeEvent`, `eventsOnDay`, `expandEvents`…
