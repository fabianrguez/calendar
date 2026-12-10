---

title: Introduction
description: What Calendar is and how it is organized.
---

`@fabianrguez/calendar-react` is the React adapter of Calendar: an event calendar component styled with Tailwind CSS v4. The library manages the UI and the state, but **you decide where the data is stored**.

It is built on top of [`@fabianrguez/calendar-core`](/core/introduction/) and re-exports what you need from it, so you only install the React package.

## Features

- `month`, `week`, `day`, `days`, `year`, `agenda` and `timeline` views.
- Controlled and uncontrolled modes, with synchronous or asynchronous storage adapters.
- Recurring events with _this_, _following_ or _all_ scope.
- Multiple calendar layers, resources, working hours and undo/redo.
- Animations that respect `prefers-reduced-motion`.
- Print mode, swipe navigation and an alternative mobile view.
- `.ics` import and export (from the [core](/core/ics/)).
