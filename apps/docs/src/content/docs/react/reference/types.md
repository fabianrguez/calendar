---

title: Types
description: Main types and render contexts.
---

Imported from `@fabianrguez/calendar-react` (or `@fabianrguez/calendar-core`).

## Model

```ts
type CalendarView = "month" | "week" | "day" | "agenda" | "year" | "days" | "timeline";

// A built-in view or the id of one of your `customViews`.
type ViewId = CalendarView | (string & {});
type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday
type RecurrenceScope = "this" | "following" | "all";

interface CalendarSource {
  id: string;
  label: string;
  color: string;
  visible?: boolean; // true by default
}

interface Resource {
  id: string;
  title: string;
  color?: string;
  subtitle?: string;
}

interface BusinessHours {
  daysOfWeek?: WeekDay[]; // Monday to Friday by default
  startTime?: string; // "09:00"
  endTime?: string; // "17:00" or "24:00"
}

interface DateRange {
  start: Date;
  end: Date; // exclusive
}
```

`CalendarEvent` and `RecurrenceRule` are described in [Events](/react/guides/events/) and [Recurring events](/react/guides/recurrence/).

## Callbacks

```ts
interface EventMoveEvent {
  event: CalendarEvent;
  next: CalendarEvent;
}
interface EventResizeEvent {
  event: CalendarEvent;
  next: CalendarEvent;
}
interface SlotSelectEvent {
  start: Date;
  end: Date;
  allDay: boolean;
  resourceId?: string;
}
```

## Render contexts

| Prop                 | Context                                                                                                                                                                                         |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `renderEvent`        | `event`, `view`, `isDragging`, `timeLabel`, `actions` (`update`, `remove`), `classNames`                                                                                                        |
| `renderDayHeader`    | `date`, `view`, `isToday`, `classNames`                                                                                                                                                         |
| `renderToolbar`      | `date`, `view`, `views`, `viewLabel`, `title`, `labels`, `classNames`, `setView`, `setDate`, `prev`, `next`, `today`, `undo`, `redo`, `canUndo`, `canRedo`, `print`                             |
| `renderEventPopover` | `event`, `timeLabel`, `color`, `anchor` (`DOMRect`), `close`, `edit?`, `remove?`, `labels`, `classNames`                                                                                        |
| `renderEventForm`    | `event` (`null` when creating), `initial` (`start`, `end`, `allDay`, `resourceId`), `submit(values, { scope })`, `cancel`, `remove?(scope)`, `calendars?`, `resources?`, `labels`, `classNames` |

## Storage

```ts
interface StorageAdapter {
  load(): CalendarEvent[] | null | Promise<CalendarEvent[] | null>;
  save(events: CalendarEvent[]): void | Promise<void>;
}
```

## Props groups and hook

```ts
interface TimeGridOptions {
  startHour?: number;
  endHour?: number;
  hourHeight?: number;
  slotMinutes?: number;
  scrollToHour?: number;
  height?: number;
}

interface CalendarPermissions {
  add?: boolean;
  edit?: boolean;
  remove?: boolean;
  drag?: boolean;
  resize?: boolean;
}

interface UseCalendarStoreResult {
  store: CalendarStore;
  events: CalendarEvent[];
  calendarProps: { events: CalendarEvent[]; onChange: (events: CalendarEvent[]) => void };
}

// Input of store.addEvent: `id` is generated and `end` defaults to start + 1 hour.
type NewEvent = Partial<CalendarEvent> & Pick<CalendarEvent, "title" | "start">;
```
