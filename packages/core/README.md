# @fabianrguez/calendar-core

Framework-free calendar logic: dates, events, recurrence, overlap layout, an observable store, storage adapters and iCalendar (`.ics`). No UI, no DOM.

```bash
npm install @fabianrguez/calendar-core
```

```ts
import { createCalendarStore, createWebStorage, eventUtils, getVisibleRange } from "@fabianrguez/calendar-core";

const store = createCalendarStore({ defaultEvents, storage: createWebStorage("my-calendar") });
const range = getVisibleRange("month", new Date(), 1);
const events = eventUtils.expandEvents(store.getState(), range);

store.subscribe((next) => console.log(next));
```

Using React? Install [`@fabianrguez/calendar-react`](../react), which re-exports all of this.
