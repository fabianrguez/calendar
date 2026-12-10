---

title: Store
description: An observable events store.
---

`createCalendarStore` keeps the event list, notifies subscribers and persists through an optional [storage adapter](/core/storage/).

```ts
import { createCalendarStore } from "@fabianrguez/calendar-core";

const store = createCalendarStore({ defaultEvents, storage });

const unsubscribe = store.subscribe((events) => console.log(events));

store.addEvent({ title: "Meeting", start, end });
```

## Options

| Option           | Description                                                  |
| ---------------- | ------------------------------------------------------------ |
| `defaultEvents`  | Initial events.                                              |
| `storage`        | A `StorageAdapter`, synchronous or asynchronous.             |
| `onChange`       | Called with the full list after every change.                |
| `onStorageError` | Load or save errors. Defaults to `console.error`.            |
| `undoRedo`       | `true` (100 steps) or a number: enables `undo()` / `redo()`. |

## API

| Member                    | Description                                                                                                             |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `getState()`              | Current events.                                                                                                         |
| `ready`                   | Promise that resolves when the initial load finishes.                                                                   |
| `setEvents(events)`       | Replaces the list.                                                                                                      |
| `subscribe(listener)`     | Returns an unsubscribe function.                                                                                        |
| `addEvent(input)`         | Adds and returns the new event (`NewEvent`: `id` and `end` are optional; dates may be `Date`, ISO string or timestamp). |
| `getEventsInRange(range)` | Events overlapping `{ start, end }`, recurring series expanded.                                                         |
| `updateEvent(id, patch)`  | Partial update.                                                                                                         |
| `removeEvent(id)`         | Removes an event.                                                                                                       |
| `moveEvent(id, newStart)` | Moves keeping the duration.                                                                                             |
| `resizeEvent(id, newEnd)` | Changes the end.                                                                                                        |
| `undo()` / `redo()`       | Step through the history (needs `undoRedo`).                                                                            |
| `canUndo()` / `canRedo()` | Whether there is something to undo / redo.                                                                              |

## Errors you can read

`addEvent` throws a descriptive error for an invalid date, an `end` before `start`, a missing `title` or a duplicated `id`, for example: ``[calendar] `start` is not a valid date: nope.``

If the user changes something while an asynchronous load is still pending, the change wins over the loaded data.
