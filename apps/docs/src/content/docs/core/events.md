---

title: Events
description: Pure functions to work with event lists (eventUtils).
---

Every function in `eventUtils` receives an event list and returns a **new** one, which makes them ideal for controlled state.

```ts
import { eventUtils, type CalendarEvent } from "@fabianrguez/calendar-core";

let events: CalendarEvent[] = [];

events = eventUtils.addEvent(events, { title: "Meeting", start, end });
events = eventUtils.moveEvent(events, "id-1", new Date(2026, 11, 4, 10));
events = eventUtils.resizeEvent(events, "id-1", new Date(2026, 11, 4, 12));
events = eventUtils.removeEvent(events, "id-1");
```

## Functions

| Function                          | Description                                                        |
| --------------------------------- | ------------------------------------------------------------------ |
| `addEvent(events, input)`         | Adds an event. `id` is generated and `end` defaults to one hour.   |
| `updateEvent(events, id, patch)`  | Applies a partial update.                                          |
| `removeEvent(events, id)`         | Removes an event.                                                  |
| `moveEvent(events, id, newStart)` | Moves an event keeping its duration.                               |
| `resizeEvent(events, id, newEnd)` | Changes the end of an event.                                       |
| `shiftEvent(event, newStart)`     | Returns the `{ start, end }` an event would have at `newStart`.    |
| `eventsInRange(events, range)`    | Events overlapping a `DateRange`.                                  |
| `eventsOnDay(events, day)`        | Events overlapping a day.                                          |
| `sortEvents(events)`              | All-day first, then by start and longest first.                    |
| `effectiveEnd(event)`             | Last instant the event occupies (all-day events cover whole days). |

For recurring series see [Recurrence](/core/recurrence/).
