# Calendar

A customizable event calendar for React (month, week, day and agenda views), styled with Tailwind CSS v4. Same architecture as [kanban-board](../kanban-board): a framework-free **core** plus a **React** component. It handles the UI and the state; **you decide where to store it**.

## Packages

| Package | Description |
|---|---|
| [`@fabianrguez/calendar-react`](./packages/react) | React component (`<Calendar />`), pointer-based drag, resize and range selection (mouse, pen, touch). |
| [`@fabianrguez/calendar-core`](./packages/core) | State and logic with no UI or framework: date utils, `eventUtils`, overlap layout, store, storage, labels. |

`apps/demo` is a React demo and `apps/docs` is the documentation site (Astro Starlight, English and Spanish, with live demos): `npm run docs:dev` / `npm run docs:build`.

## Usage

```tsx
import { Calendar } from "@fabianrguez/calendar-react";
import { createWebStorage } from "@fabianrguez/calendar-core"; // also re-exported by calendar-react

<Calendar defaultEvents={events} storage={createWebStorage("my-calendar")} allowAdd allowEdit allowRemove />
```

In your CSS (Tailwind v4). Without Tailwind, use `import "@fabianrguez/calendar-react/styles.css"` instead:

```css
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

## Events

```ts
interface CalendarEvent {
  id: string; title: string;
  start: Date; end: Date;      // end is exclusive
  allDay?: boolean; description?: string;
  color?: string;              // any CSS color
  data?: Record<string, unknown>; // for custom renders
  recurrence?: RecurrenceRule;    // makes it a recurring series
}
```

### Recurring events

```ts
{ id: "gym", title: "Gym", start, end, recurrence: { freq: "weekly", byWeekday: [1, 3], until: new Date(2025, 5, 30) } }
// RecurrenceRule: { freq: "daily"|"weekly"|"monthly"|"yearly", interval?, byWeekday?, until?, count?, exceptions? }
```

The series is stored once (in `events`, `onChange` and storage) and expanded into occurrences for display. Occurrences have `seriesId` and the id `${seriesId}::${start ms}`; `onEventClick`, `renderEvent` and `renderEventForm` receive the occurrence.

- Editing/removing an occurrence takes a **scope**: `"this"` (it becomes a standalone event), `"following"` (the series is split) or `"all"`. The default form shows the options; a custom `renderEventForm` passes it with `submit(values, { scope })` and `remove(scope)`, and sets the rule with `values.recurrence` (`undefined` removes it).
- Dragging or resizing an occurrence applies `recurringDragScope` (default `"this"`).
- Core helpers: `eventUtils.expandEvents(events, range)`, `eventUtils.updateOccurrence(events, occ, patch, scope)` and `eventUtils.removeOccurrence(events, occ, scope)`.
- Not supported yet: monthly "nth weekday" rules.

### iCalendar import/export

`toICS(events, { name? })` and `parseICS(text)` (from `@fabianrguez/calendar-core`) convert to and from `.ics` files (Google, Apple, Outlook). Supported: UID, SUMMARY, DESCRIPTION, DTSTART/DTEND (timed and all-day), RRULE (FREQ, INTERVAL, BYDAY, COUNT, UNTIL) and EXDATE.

## Main props

| Prop | Description |
|---|---|
| `events` / `onChange` | Controlled mode |
| `defaultEvents` / `storage` | Uncontrolled mode (+ persistence with a `StorageAdapter`, sync or async) |
| `view` / `defaultView` / `onViewChange`, `date` / `defaultDate` / `onDateChange` | Current view (`month`, `week`, `day`, `agenda`) and reference date, controlled or not |
| `onRangeChange({ start, end, view })` | Fires when the visible range changes (`end` exclusive). Use it to fetch events per range with any data library (TanStack Query, SWR…) and feed them through `events` |
| `views` | Views offered in the toolbar |
| `onEventClick`, `onEventMove`, `onEventResize`, `onEventAdd/Edit/Remove`, `onSlotSelect` | Events |
| `renderEvent`, `renderDayHeader`, `renderToolbar`, `renderEmpty`, `renderEventForm` | Render props |
| `className`, `classNames` | Per-slot classes (merged with `tailwind-merge`, yours win) |
| `labels`, `locale`, `hour12`, `weekStartsOn` | i18n and week/clock settings |
| `dayStartHour`, `dayEndHour`, `hourHeight`, `slotMinutes`, `scrollToHour`, `timeGridHeight` | Time grid (week/day) layout |
| `maxEventsPerDay`, `agendaDays`, `hideToolbar` | Month / agenda / toolbar |
| `allowAdd`, `allowEdit`, `allowRemove` | Flags, `false` by default (opt-in) |
| `animated` | View, event and dialog animations (`true` by default, honors `prefers-reduced-motion`). Keyframes ship with the component; no extra CSS needed |
| `disableDrag`, `disableResize` | Disable moving / resizing events (`false` by default) |

Interactions use pointer events (on touch, long-press to start dragging so scrolling still works). Esc cancels.

- **Move**: drag an event to another day (month, all-day row) or time slot (week/day). Multi-day bars keep the grabbed day.
- **Resize**: drag the top/bottom edge of a timed block, or the left/right edge of an all-day / multi-day bar.
- **Select**: drag across days or slots to create an event for that range (`allowAdd` / `onSlotSelect`). Click an event to edit (`allowEdit`).
- All-day and multi-day events render as continuous bars; the time grid auto-scrolls near its edges.

### Business hours, views and UX

- `businessHours` (`true` = Mon–Fri 9–17, or one/several `{ daysOfWeek, startTime, endTime }`) shades closed time (`classNames.nonBusinessHours`; month cells get `data-non-business`). `constrainToBusinessHours` rejects selections, moves and resizes outside it.
- `selectAllow(range)` / `eventAllow(next, event)`: return `false` to forbid a create / move / resize (the drag preview disappears).
- Views `"days"` (N days from the current date, `dayCount`, default 3) and `"year"` are opt-in: `views={["month","week","days","year"]}`.
- `weekends={false}` / `hiddenDays={[0, 6]}` hide weekdays; `weekNumbers` shows ISO week numbers.
- `popover`: clicking an event opens a details popover (Edit / Delete); replace its content with `renderEventPopover`. `moreLinkAction`: `"popover"` (default, lists the day's events) or `"day"`.
- Direct navigation: clicking the toolbar title opens a picker to jump to any year, month, ISO week or date (`datePicker={false}` disables it; `dateOfWeek(year, week)` is exported). Custom toolbars can just call `setDate`.
- Keyboard: arrows move between month cells (PageUp/PageDown change month, Enter creates); on an event, Alt+Arrow moves it and Alt+Shift+Arrow resizes it, announced via a live region (`labels.eventMoved`).

`classNames` slots: `calendar, toolbar, toolbarTitle, toolbarGroup, button, buttonActive, input, monthGrid, weekdayHeader, dayCell, dayNumber, dayHeader, timeGrid, timeLabel, timeSlot, allDayRow, nowIndicator, event, eventTitle, eventTime, moreLink, nonBusinessHours, weekNumber, popover, yearGrid, yearDay, agenda, agendaDay, agendaEmpty, form, overlay`.
Elements expose `data-today`, `data-outside-month`, `data-dragging` and `data-all-day` for styling with `data-[…]:` variants.
`eventUtils` exports the pure state functions (`addEvent`, `moveEvent`, `resizeEvent`, `eventsOnDay`, …) for controlled mode.

## Examples (apps/demo)

Run `npm run dev` and use the tabs (each lives in `apps/demo/src/examples`):

- **Modal propio**: a custom side sheet via `renderEventForm` (scope picker for recurring events included).
- **Estilo Apple** / **Estilo Google**: `renderToolbar`, `renderDayHeader` and `classNames`. Google is controlled (`events`, `date`, `view`) with a mini month and calendar filters.
- **shadcn/ui**: light and dark, by remapping CSS variables.
- **Horario laboral y vistas**: business hours with a lunch break, hidden weekends, week numbers, year / N-days views and popovers.
- **Estilo Notion**, **Estilo Outlook** (sidebar de filtros + horario laboral), **Calendario editorial** (`renderEvent` + `renderEventPopover`) y **Heatmap de hábitos** (vista año con `data-count` en cada día).
- **Retro / neobrutalista**: bordes gruesos, sombras duras y tipografía monoespaciada solo con `classNames` y `renderToolbar`.
- **Calendario deportivo**: partidos con escudos y marcador (`renderEvent` distinto en mes y agenda) y popover tipo «match center».
- **Render props**, **Reservas** (read-only availability picker with `onSlotSelect`) and **Widget agenda** (agenda-only, no toolbar).

Every event exposes `--event-color` (its color), so `classNames.event` can restyle it per event, e.g. `!bg-[var(--event-color)]`. Month day numbers expose `data-today`.

## Development

`npm run lint` / `npm run lint:fix` / `npm run format` use [Biome](https://biomejs.dev) (config in `biome.json`; file names must be kebab-case).

```bash
npm install
npm run dev     # demo
npm test        # library tests
npm run build   # build libraries and demo
```

## Resources, layers, undo, print and mobile

- **`resources`** (`{id,title,subtitle?,color?}[]`) adds the `timeline` view: one day, one row per resource, hours as columns. Events use `resourceId`; dragging between rows changes it (Alt+↑/↓ with the keyboard). `timelineHourWidth` sets the column width (default 80). Events without a resource go to an "Unassigned" row.
- **`calendars`** (`{id,label,color,visible?}[]`) layers events through `calendarId`. A checkbox list toggles them (`hideCalendarList` hides it, `onCalendarVisibilityChange` listens). Color resolves as event color → calendar → resource.
- **`undoRedo`** (`true` or a step limit): toolbar buttons and Ctrl/Cmd+Z, Ctrl+Shift+Z / Ctrl+Y.
- **`apiRef`** exposes `undo, redo, canUndo, canRedo, print, prev, next, today`.
- **`printable`** adds a Print button; print styles isolate the calendar and expand scroll areas.
- **`mobileView`** / **`mobileBreakpoint`** (640) switch view on small screens; **`swipeNavigation`** (default `true`) navigates with a quick horizontal flick.
- New labels: `undo, redo, print, calendars, calendar, resource, unassigned, periodChanged`, `views.timeline`.
- Accessibility: root is a labelled region, dialogs trap and restore focus, period changes are announced, and axe tests run in CI.
