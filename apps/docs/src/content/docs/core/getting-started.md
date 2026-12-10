---

title: Getting started
description: "Initialize a calendar with the core: store, visible range and rendering."
---

The core has no UI, so a calendar is built from three pieces: a **store** that holds the events, the **visible range** of the current view, and **your own rendering**. This example renders a month with plain DOM.

## 1. Create the store

```ts
import { createCalendarStore, createWebStorage, type CalendarEvent } from "@fabianrguez/calendar-core";

const defaultEvents: CalendarEvent[] = [
  { id: "1", title: "Meeting", start: new Date(2026, 11, 9, 10), end: new Date(2026, 11, 9, 11) },
];

const store = createCalendarStore({
  defaultEvents, // used when there is nothing in storage
  storage: createWebStorage("my-calendar"), // optional: persists in localStorage
});

await store.ready; // wait for the initial load (only needed with async storage)
```

## 2. Keep the view state

The current date and view are plain variables; the core only gives you helpers to work with them.

```ts
import { getVisibleRange, navigate, type CalendarView } from "@fabianrguez/calendar-core";

let view: CalendarView = "month";
let date = new Date();

const prev = () => {
  date = navigate(view, date, -1);
  render();
};
const next = () => {
  date = navigate(view, date, 1);
  render();
};
```

## 3. Render

Expand recurring events for the visible range and place them on each day:

```ts
import { eventUtils, getMonthGrid } from "@fabianrguez/calendar-core";

const root = document.querySelector("#calendar")!;

function render() {
  const weekStartsOn = 1; // Monday
  const range = getVisibleRange(view, date, weekStartsOn);
  const events = eventUtils.expandEvents(store.getState(), range);

  root.innerHTML = getMonthGrid(date, weekStartsOn)
    .map((week) =>
      week
        .map((day) => {
          const items = eventUtils
            .eventsOnDay(events, day)
            .map((e) => `<li>${e.title}</li>`)
            .join("");

          return `<div><b>${day.getDate()}</b><ul>${items}</ul></div>`;
        })
        .join(""),
    )
    .join("");
}

store.subscribe(render); // re-render on every change
render();
```

:::caution
Escape user-provided text (such as `title`) before putting it in `innerHTML`, or build the nodes with `textContent`.
:::

## 4. Change events

Every mutation notifies subscribers and persists through the adapter:

```ts
const created = store.addEvent({ title: "Lunch", start: new Date(2026, 11, 10, 14) });

store.moveEvent(created.id, new Date(2026, 11, 11, 14));
store.removeEvent(created.id);
```

## Next steps

- [Dates](/core/dates/) for grids, ranges and navigation per view.
- [Layout](/core/layout/) to position overlapping events in time grids and multi-day bars.
- [Recurrence](/core/recurrence/) and [Storage](/core/storage/).
- Using React? The [`<Calendar />` component](/react/getting-started/) does all of this for you.
