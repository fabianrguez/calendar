---

title: Tipos
description: Tipos principales y contextos de render.
---

Se importan desde `@fabianrguez/calendar-react` (o `@fabianrguez/calendar-core`).

## Modelo

```ts
type CalendarView = "month" | "week" | "day" | "agenda" | "year" | "days" | "timeline";

// A built-in view or the id of one of your `customViews`.
type ViewId = CalendarView | (string & {});
type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = domingo
type RecurrenceScope = "this" | "following" | "all";

interface CalendarSource {
  id: string;
  label: string;
  color: string;
  visible?: boolean; // true por defecto
}

interface Resource {
  id: string;
  title: string;
  color?: string;
  subtitle?: string;
}

interface BusinessHours {
  daysOfWeek?: WeekDay[]; // lunes a viernes por defecto
  startTime?: string; // "09:00"
  endTime?: string; // "17:00" o "24:00"
}

interface DateRange {
  start: Date;
  end: Date; // exclusivo
}
```

`CalendarEvent` y `RecurrenceRule` se describen en [Eventos](/es/react/guides/events/) y [Eventos recurrentes](/es/react/guides/recurrence/).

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

## Contextos de render

| Prop                 | Contexto                                                                                                                                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `renderEvent`        | `event`, `view`, `isDragging`, `timeLabel`, `actions` (`update`, `remove`), `classNames`                                                                                                   |
| `renderDayHeader`    | `date`, `view`, `isToday`, `classNames`                                                                                                                                                    |
| `renderToolbar`      | `date`, `view`, `views`, `viewLabel`, `title`, `labels`, `classNames`, `setView`, `setDate`, `prev`, `next`, `today`, `undo`, `redo`, `canUndo`, `canRedo`, `print`                        |
| `renderEventPopover` | `event`, `timeLabel`, `color`, `anchor` (`DOMRect`), `close`, `edit?`, `remove?`, `labels`, `classNames`                                                                                   |
| `renderEventForm`    | `event` (`null` al crear), `initial` (`start`, `end`, `allDay`, `resourceId`), `submit(values, { scope })`, `cancel`, `remove?(scope)`, `calendars?`, `resources?`, `labels`, `classNames` |

## Almacenamiento

```ts
interface StorageAdapter {
  load(): CalendarEvent[] | null | Promise<CalendarEvent[] | null>;
  save(events: CalendarEvent[]): void | Promise<void>;
}
```

## Grupos de props y hook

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

// Entrada de store.addEvent: el `id` se genera y `end` vale start + 1 hora por defecto.
type NewEvent = Partial<CalendarEvent> & Pick<CalendarEvent, "title" | "start">;
```
