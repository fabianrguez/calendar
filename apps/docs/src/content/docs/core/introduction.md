---

title: Introduction
description: "@fabianrguez/calendar-core: calendar logic with no UI and no framework."
---

`@fabianrguez/calendar-core` is the framework-free half of Calendar. It depends on neither React nor the DOM, so you can use it in Node, workers or any UI library to build your own calendar.

## What it includes

- **Dates**: month grids, week helpers, visible ranges and navigation per view.
- **Events**: pure functions to add, update, move, resize and remove events.
- **Recurrence**: expand series into occurrences and edit them with a scope.
- **Layout**: place overlapping events in columns and multi-day bars in lanes.
- **Store and storage**: an observable events store with synchronous or asynchronous persistence.
- **iCalendar**: `.ics` import and export.
- **Utilities**: labels, business hours and id generation.

:::tip
Building a React app? Use the [React package](/react/introduction/), which re-exports everything you need from the core.
:::
