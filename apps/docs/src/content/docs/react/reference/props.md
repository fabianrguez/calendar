---

title: <Calendar /> props
description: All the component's props.
---

All are optional. `editable` and every `permissions` flag default to `false`.

## Data

| Prop                         | Type                    | Description                                         |
| ---------------------------- | ----------------------- | --------------------------------------------------- |
| `events`                     | `CalendarEvent[]`       | Controlled mode.                                    |
| `onChange`                   | `(events) => void`      | Full list after every change.                       |
| `defaultEvents`              | `CalendarEvent[]`       | Uncontrolled mode: initial events.                  |
| `storage`                    | `StorageAdapter`        | Persistence (sync or async). Uncontrolled only.     |
| `onStorageError`             | `(error) => void`       | Error on load or save. Defaults to `console.error`. |
| `calendars`                  | `CalendarSource[]`      | Event layers (`event.calendarId`).                  |
| `onCalendarVisibilityChange` | `(id, visible) => void` | Called when a layer is shown or hidden.             |

| `resources` | `Resource[]` | Timeline rows (`event.resourceId`). |

## View and date

| Prop                                    | Type                             | Description                                                                                                 |
| --------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `view` / `defaultView` / `onViewChange` | `ViewId`                         | Current view, controlled or not.                                                                            |
| `date` / `defaultDate` / `onDateChange` | `Date`                           | Reference date, controlled or not.                                                                          |
| `onRangeChange`                         | `({ start, end, view }) => void` | The visible range changes (`end` exclusive).                                                                |
| `views`                                 | `ViewId[]`                       | Toolbar views. Defaults to `month`, `week`, `day`, `agenda` (+ `timeline` with `resources`).                |
| `customViews`                           | `Record<string, CustomView>`     | Your own views, keyed by id. Add the ids to `views`. See [Custom views](/react/guides/views/#custom-views). |
| `dayCount`                              | `number`                         | Days in the `days` view (3).                                                                                |
| `agendaDays`                            | `number`                         | Days in the agenda (30).                                                                                    |
| `datePicker`                            | `boolean`                        | Jump picker when clicking the title (`true`).                                                               |
| `toolbar`                               | `boolean`                        | Shows the toolbar (`true`). `toolbar={false}` hides it.                                                     |

## Permissions and behavior

| Prop                      | Type                                  | Description                                                 |
| ------------------------- | ------------------------------------- | ----------------------------------------------------------- |
| `editable`                | `boolean`                             | Shortcut for `permissions` add + edit + remove.             |
| `permissions`             | `{ add, edit, remove, drag, resize }` | Fine-grained flags; each one overrides `editable`.          |
| `draggable` / `resizable` | `boolean`                             | Move / resize events (`true`). They win over `permissions`. |
| `recurringDragScope`      | `RecurrenceScope`                     | Scope when dragging an occurrence (`"this"`).               |
| `selectAllow`             | `(range) => boolean`                  | `false` prevents creating over that range.                  |
| `eventAllow`              | `(next, event) => boolean`            | `false` prevents moving/resizing.                           |
| `popover`                 | `boolean`                             | Detail popover when clicking an event.                      |
| `moreLinkAction`          | `"popover" \| "day"`                  | What "+N more" does.                                        |
| `undoRedo`                | `boolean \| number`                   | Undo/redo; a number sets the limit (100 with `true`).       |
| `printable`               | `boolean`                             | Print button.                                               |
| `animated`                | `boolean`                             | Animations (`true`).                                        |
| `apiRef`                  | `Ref<CalendarApi>`                    | [Imperative API](/react/reference/api/).                    |

## Events (callbacks)

`onEventClick(event)`, `onEventMove({ event, next })`, `onEventResize({ event, next })` (see [cancelling](#cancel-a-move-or-resize)), `onEventAdd(event)`, `onEventEdit(event)`, `onEventRemove(event)` and `onSlotSelect({ start, end, allDay, resourceId? })`.

### Cancel a move or resize

`onEventMove` and `onEventResize` can veto the change. Return `false` to cancel it, or return a promise: the change is applied right away and reverted if the promise resolves to `false` or rejects.

```tsx
<Calendar
  onEventMove={({ next }) =>
    api.reschedule(next.id, next.start).then(
      () => true,
      () => false,
    )
  }
/>;
```

### Typed `event.data`

`Calendar` is generic over the type of `event.data`, inferred from `events` or set explicitly: `<Calendar<{ room: string }> events={events} renderEvent={({ event }) => event.data?.room} />`. Use `CalendarEvent<MyData>` for your own arrays.

### Callbacks do not need `useCallback`

The calendar reads callbacks and render props on every render, so inline functions are fine and never cause extra work.

## Render props

`renderEvent`, `renderDayHeader`, `renderToolbar`, `renderEmpty`, `renderEventPopover` and `renderEventForm`. Contexts are in [Types](/react/reference/types/).

## Style and language

| Prop           | Type              | Description                                       |
| -------------- | ----------------- | ------------------------------------------------- |
| `className`    | `string`          | Class of the root container.                      |
| `classNames`   | `ClassNames`      | Classes per [slot](/react/reference/classnames/). |
| `labels`       | `Partial<Labels>` | Texts (English by default).                       |
| `locale`       | `string`          | BCP 47; defaults to the browser's.                |
| `weekStartsOn` | `WeekDay`         | `0` = Sunday (default).                           |
| `hour12`       | `boolean`         | 12-hour clock; defaults to the locale's.          |

## Time grid and month

| Prop                          | Default                                                                 | Description                                           |
| ----------------------------- | ----------------------------------------------------------------------- | ----------------------------------------------------- |
| `timeGrid`                    | `{ startHour, endHour, hourHeight, slotMinutes, scrollToHour, height }` | Grouped alias of the time grid props. Flat props win. |
| `dayStartHour` / `dayEndHour` | `0` / `24`                                                              | First and last visible hours in week/day.             |
| `hourHeight`                  | `48`                                                                    | Pixels per hour.                                      |
| `slotMinutes`                 | `30`                                                                    | Step for dragging, resizing and selecting.            |
| `scrollToHour`                | `8`                                                                     | Hour to scroll to on open.                            |
| `timeGridHeight`              | `640`                                                                   | Maximum height (px) of the scrollable grid.           |
| `maxEventsPerDay`             | `3`                                                                     | Events per month cell before "+N more".               |
| `timelineHourWidth`           | `80`                                                                    | Pixels per hour in the timeline.                      |
| `weekends`                    | `true`                                                                  | `false` hides Saturday and Sunday.                    |
| `hiddenDays`                  | —                                                                       | Hidden days of the week.                              |
| `weekNumbers`                 | `false`                                                                 | ISO weeks.                                            |
| `businessHours`               | —                                                                       | `true`, an object or a list of `BusinessHours`.       |
| `constrainToBusinessHours`    | `false`                                                                 | Forces staying within business hours.                 |

## Mobile

| Prop               | Default | Description                           |
| ------------------ | ------- | ------------------------------------- |
| `mobileView`       | —       | View on narrow screens.               |
| `mobileBreakpoint` | `640`   | Maximum width (px) considered mobile. |
| `swipeNavigation`  | `true`  | Swipe to change period.               |
