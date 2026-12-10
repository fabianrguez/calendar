---

title: State and storage
description: Controlled mode, uncontrolled mode and storage adapters.
---

## Controlled mode

You own the event list:

```tsx
const [events, setEvents] = useState<CalendarEvent[]>(initial);

<Calendar events={events} onChange={setEvents} editable />;
```

`onChange` receives the full list after every add, edit, delete, move or resize.

## Uncontrolled mode

Pass `defaultEvents` and let the component keep the state. Add `storage` to persist it:

```tsx
import { createWebStorage } from "@fabianrguez/calendar-react";

<Calendar defaultEvents={seed} storage={createWebStorage("my-calendar")} />;
```

`createWebStorage(key, { storage?, version?, migrate? })` uses `localStorage` by default; pass `sessionStorage` or another object with `getItem`/`setItem` if you prefer.

## Custom adapter

The adapter can be **synchronous or asynchronous**:

```ts
const apiStorage: StorageAdapter = {
  async load() {
    const res = await fetch("/api/events");

    return res.ok ? parseEvents(await res.text()) : null;
  },
  async save(events) {
    await fetch("/api/events", { method: "PUT", body: serializeEvents(events) });
  },
};
```

`load` returns `null` if there is nothing (or it is invalid). Load or save errors go to `onStorageError` (`console.error` by default). `parseEvents` and `serializeEvents` convert dates correctly.

## `useCalendarStore`

To change events from outside the calendar (a button, a websocket) or to persist them, use the hook. It creates a [store](/core/store/) once and keeps the component subscribed:

```tsx
import { Calendar, createWebStorage, useCalendarStore } from "@fabianrguez/calendar-react";

function App() {
  const { store, events, calendarProps } = useCalendarStore({ storage: createWebStorage("my-calendar") });

  return (
    <>
      <button onClick={() => store.addEvent({ title: "Call", start: new Date() })}>Add</button>
      <Calendar {...calendarProps} editable />
    </>
  );
}
```

`calendarProps` is `{ events, onChange }`. The store also offers `updateEvent`, `removeEvent`, `moveEvent`, `resizeEvent` and `getEventsInRange`.

## Remote data

You don't need a "remote source": fetch the data with the library of your choice, map it to `CalendarEvent[]` and pass it through `events`. Combine it with `onRangeChange` to request only the visible range.

## Without React

The state logic is also available as a UI-free [store](/core/store/) in the core package.
